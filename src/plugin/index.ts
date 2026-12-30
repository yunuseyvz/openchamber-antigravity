// OpenCode plugin: Google Antigravity models in the model picker, each turn run by the user's own unmodified
// `agy acp` through the Agent Client Protocol, with agy's own tools and loop, plus OpenChamber's tools over MCP.
import { isDeepStrictEqual } from 'node:util';
import { signedIn } from './agent.ts';
import { closeBridge, type ToolApi } from './bridge.ts';
import { catalogID, discover, type Catalog, type CatalogModel } from './catalog.ts';
import { debug } from './debug.ts';
import { PROVIDER_ID } from './history.ts';
import { imageTool } from './image.ts';
import { AntigravityModel, closeAll, KIND_HEADER, sessionFolder, type Runtime } from './model.ts';
import { isRecord } from './tools.ts';

const PACKAGE = 'aisdk:@openchamber/antigravity';
const CATALOG_KEY = 'catalog';
const REFRESH_MS = 60 * 60_000;
// After a failed discovery, wait before starting agy again.
const RETRY_MS = 5 * 60_000;
// While agy is missing or signed out, how often to check whether the user has set it up.
const SETUP_POLL_MS = 20_000;
const TITLE_MAX = 60;

// One catalog for every project OpenCode opens; each project's setup only reads it.
let catalog: Catalog | undefined;
let discovering: Promise<void> | undefined;
let failedAt = 0;
// The last discovery failed because agy was missing or signed out.
let awaitingSetup = false;
let setupCheckedAt = 0;
let runtimes = 0;
const reloads = new Set<() => Promise<void>>();

const readCatalog = (value: unknown): Catalog | undefined =>
  isRecord(value) && Array.isArray(value.models) && typeof value.image === 'boolean' && isRecord(value.limits) && typeof value.checked === 'number'
    ? (value as unknown as Catalog)
    : undefined;

function toModel(model: CatalogModel, image: boolean, limits: Record<string, number>) {
  return {
    id: model.id,
    modelID: model.modelID,
    providerID: PROVIDER_ID,
    name: model.name,
    variants: model.variants,
    // agy runs its own loop: OpenCode never hands it tool definitions to answer with calls. OpenChamber's tools reach
    // it as an MCP server instead (bridge.ts), which agy calls itself.
    capabilities: { tools: false, input: image ? ['text', 'image'] : ['text'], output: ['text'] },
    time: { released: 0 },
    cost: [],
    status: 'active',
    enabled: true,
    limit: { context: limits[model.id] ?? 0, output: 0 },
  };
}

function textOf(content: unknown): string {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .map((part) => (isRecord(part) && part.type === 'text' && typeof part.text === 'string' ? part.text : ''))
    .filter(Boolean)
    .join(' ');
}

/** A title from the first message, made here so naming a chat never starts an agy session. */
function localTitle(messages: readonly unknown[]) {
  const first = messages.find((message) => isRecord(message) && message.role === 'user');
  const request = textOf(isRecord(first) ? first.content : undefined);
  // OpenCode wraps the chat's first message in its title instruction.
  const quoted = /<message>([\s\S]*?)<\/message>/.exec(request)?.[1] ?? request;
  const text = quoted.replace(/\s+/g, ' ').trim();
  if (!text) return 'Antigravity chat';
  if (text.length <= TITLE_MAX) return text;
  const cut = text.slice(0, TITLE_MAX);
  const space = cut.lastIndexOf(' ');
  return `${(space > TITLE_MAX / 2 ? cut.slice(0, space) : cut).trimEnd()}…`;
}

/** The instruction files OpenCode loaded for a request, as one text for a fresh agy session. */
function instructionsOf(system: readonly unknown[]) {
  const texts: string[] = [];
  for (const part of system) {
    if (!isRecord(part) || !isRecord(part.metadata) || !isRecord(part.metadata.experimental)) continue;
    const entries = part.metadata.experimental.instructions;
    if (!Array.isArray(entries)) continue;
    for (const entry of entries) {
      if (isRecord(entry) && typeof entry.text === 'string' && entry.text.trim()) {
        texts.push(typeof entry.key === 'string' ? `<!-- ${entry.key} -->\n${entry.text.trim()}` : entry.text.trim());
      }
    }
  }
  return texts.join('\n\n');
}

// The plugin API's types live in OpenCode's own packages, which an extension cannot import; this is the part it uses.
type Context = {
  location: { directory: string };
  storage: Runtime['storage'] & { set: (key: string, value: unknown) => Promise<void> };
  permission: Runtime['permission'];
  provider: {
    transform: (edit: (editor: { get: (id: string) => { provider: { package: string } } | undefined; add: (input: unknown) => void }) => void) => Promise<unknown>;
    reload: () => Promise<void>;
  };
  aisdk: { hook: (name: 'sdk', callback: (event: { package: string; sdk?: unknown }) => void, options: { providerID: string }) => Promise<unknown> };
  session: {
    get: (input: { sessionID: string }) => Promise<{ location?: { directory?: string }; subpath?: string }>;
    hook: (name: string, callback: (event: any) => void, options?: { providerID: string }) => Promise<unknown>;
  };
  /** Older OpenCode builds have no tool registry for plugins; agy then runs without OpenChamber's tools. */
  tool?: ToolApi & {
    transform?: (edit: (editor: { add: (tool: ReturnType<typeof imageTool>) => void }) => void) => Promise<unknown>;
    reload?: () => Promise<void>;
  };
};

export default {
  id: 'openchamber-antigravity',
  async setup(ctx: Context) {
    runtimes++;
    debug('setup', { directory: ctx.location.directory, cached: Boolean(catalog) });
    catalog ??= readCatalog(await ctx.storage.get(CATALOG_KEY).catch(() => undefined));
    // An OpenCode with Antigravity built in (pull request #68406 or a later release) serves it itself.
    let builtin = false;

    const runtime: Runtime = {
      directory: ctx.location.directory,
      storage: ctx.storage,
      permission: ctx.permission,
      sessionDirectory: async (sessionID) => sessionFolder(await ctx.session.get({ sessionID })),
      instructions: new Map(),
      agents: new Map(),
      offered: new Map(),
      tools: typeof ctx.tool?.list === 'function' ? ctx.tool : undefined,
      onContextLimit(acpModelID, size) {
        if (!catalog) return;
        const id = catalogID(catalog.models, acpModelID);
        if (!id || catalog.limits[id] === size) return;
        catalog = { ...catalog, limits: { ...catalog.limits, [id]: size } };
        void ctx.storage.set(CATALOG_KEY, catalog).catch(() => {});
        for (const reload of reloads) void reload().catch(() => {});
      },
    };

    const refresh = () => {
      // A list saved before every model's context window was recorded is checked again at once.
      const complete = catalog?.models.every((model) => catalog?.limits[model.id]);
      if (catalog && complete && Date.now() - catalog.checked <= REFRESH_MS) return;
      if (Date.now() - failedAt < RETRY_MS) return;
      discovering ??= discover(ctx.location.directory, AbortSignal.timeout(60_000))
        .then(async (found) => {
          debug('discover.done', { models: found.models.map((model) => model.id) });
          awaitingSetup = false;
          const previous = catalog;
          catalog = { ...found, limits: { ...(previous?.limits ?? {}), ...found.limits }, checked: Date.now() };
          await ctx.storage.set(CATALOG_KEY, catalog).catch(() => {});
          const { checked: _before, ...was } = previous ?? { checked: 0 };
          const { checked: _now, ...now } = catalog;
          if (!isDeepStrictEqual(was, now)) await Promise.all([...reloads].map((run) => run().catch(() => {})));
        })
        .catch(async (error) => {
          failedAt = Date.now();
          awaitingSetup = !(await signedIn());
          debug('discover.failed', { error: String(error), awaitingSetup });
        })
        .finally(() => {
          discovering = undefined;
        });
    };

    await ctx.provider.transform((editor) => {
      const existing = editor.get(PROVIDER_ID);
      builtin = existing !== undefined && existing.provider.package !== PACKAGE;
      if (builtin) return;
      refresh();
      editor.add({
        info: { id: PROVIDER_ID, name: 'Google Antigravity', activation: 'auto', package: PACKAGE },
        models: (catalog?.models ?? []).map((model) => toModel(model, catalog?.image ?? false, catalog?.limits ?? {})),
      });
    });
    // Offered once agy has answered with its models, so a chat without a signed-in agy never sees the tool.
    await ctx.tool?.transform?.((editor) => {
      if (catalog) editor.add(imageTool(runtime));
    });
    const reload = async () => {
      await ctx.provider.reload();
      await ctx.tool?.reload?.();
    };
    reloads.add(reload);
    // A running OpenCode checks the list again once it is older than REFRESH_MS, and retries a failed discovery.
    const ticker = setInterval(() => {
      if (!builtin) refresh();
    }, RETRY_MS);
    ticker.unref?.();
    // The models appear soon after the user installs agy or signs in, without a restart.
    const setup = setInterval(() => {
      // Every open project has this timer; one check per interval is enough for all of them.
      if (builtin || !awaitingSetup || Date.now() - setupCheckedAt < SETUP_POLL_MS / 2) return;
      setupCheckedAt = Date.now();
      void signedIn().then((ready) => {
        if (!ready || !awaitingSetup) return;
        awaitingSetup = false;
        failedAt = 0;
        refresh();
      });
    }, SETUP_POLL_MS);
    setup.unref?.();

    await ctx.aisdk.hook(
      'sdk',
      (event) => {
        if (event.package !== PACKAGE.slice('aisdk:'.length) && event.package !== PACKAGE) return;
        event.sdk = { languageModel: (modelID: string) => new AntigravityModel(modelID, runtime) };
      },
      { providerID: PROVIDER_ID },
    );
    const scoped = { providerID: PROVIDER_ID };
    await ctx.session.hook(
      'model.request',
      (event) => {
        if (builtin) return;
        event.headers[KIND_HEADER] = event.kind;
        // Approvals follow the chat's agent; the title and compaction requests run under agents of their own.
        if (event.kind === 'primary') runtime.agents.set(event.sessionID, event.agent);
      },
      scoped,
    );
    await ctx.session.hook(
      'title',
      (event) => {
        if (!builtin) event.result = localTitle(event.messages);
      },
      scoped,
    );
    await ctx.session.hook(
      'context',
      (event) => {
        if (builtin) return;
        const text = instructionsOf(event.system);
        if (text) runtime.instructions.set(event.sessionID, text);
        if (isRecord(event.tools)) runtime.offered.set(event.sessionID, new Set(Object.keys(event.tools)));
        debug('context', { sessionID: event.sessionID, tools: isRecord(event.tools) ? Object.keys(event.tools) : undefined });
      },
      scoped,
    );
    // A failed agy turn may already have run commands; trying it again could run them twice.
    await ctx.session.hook(
      'retry',
      (event) => {
        if (!builtin) event.decision = { retry: false };
      },
      scoped,
    );

    return async () => {
      clearInterval(ticker);
      clearInterval(setup);
      reloads.delete(reload);
      if (--runtimes > 0) return;
      await closeAll();
      closeBridge();
    };
  },
};
