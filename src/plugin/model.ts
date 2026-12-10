// The model OpenCode calls for an Antigravity turn. Each OpenCode chat keeps one `agy acp` session: a turn sends only
// what agy has not seen, agy runs it with its own tools, and the whole turn comes back as one answer.
import type { RequestPermissionResponse, SessionNotification } from '@agentclientprotocol/sdk';
import type { LanguageModelV3, LanguageModelV3CallOptions, LanguageModelV3StreamPart, LanguageModelV3StreamResult } from '@ai-sdk/provider';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { connect, type Agent, type Handlers } from './agent.ts';
import { guidance, register, type Link, type ToolApi } from './bridge.ts';
import { debug } from './debug.ts';
import { blocks, PROVIDER_ID, split } from './history.ts';
import { asker, type PermissionApi } from './permission.ts';
import { isRecord } from './tools.ts';
import { translator, usage } from './turn.ts';

export const KIND_HEADER = 'x-antigravity-kind';
const SESSION_HEADER = 'x-opencode-session-id';
const SETUP_MS = 60_000;
const IDLE_MS = 10 * 60_000;

const COMPACTION_NOTE = 'Do not invoke any tools or modify any files. Output only the summary.';

const cancelled = async (): Promise<RequestPermissionResponse> => ({ outcome: { outcome: 'cancelled' } });

/** What agy says when the session it was asked to continue is gone. */
const invalidSession = (error: unknown) =>
  error instanceof Error &&
  /session.*(?:not found|expired|invalid|unknown|closed|does not exist)|(?:unknown|invalid|no such) session|agy acp exited|connection closed/i.test(error.message);

/** Where a chat's agy session stands, kept so the next turn, or OpenCode after a restart, can continue it. */
type Mapping = { acpSessionId: string; cwd: string; cursor: string };

export type Runtime = {
  directory: string;
  storage: { get: (key: string) => Promise<unknown>; set: (key: string, value: never) => Promise<void>; remove: (key: string) => Promise<void> };
  permission: PermissionApi;
  sessionDirectory: (sessionID: string) => Promise<string | undefined>;
  /** Project instructions and skills for a chat, sent when agy starts it fresh. */
  instructions: Map<string, string>;
  agents: Map<string, string>;
  /** The tools OpenCode put in a chat's last request, when it put any there. */
  offered: Map<string, ReadonlySet<string>>;
  /** OpenCode's tool registry, where OpenChamber's tools are; without it agy gets no bridge. */
  tools?: ToolApi;
  onContextLimit: (acpModelID: string, size: number) => void;
};

type Owner = { agent: Agent; cwd: string; handlers: Handlers; busy: boolean; link?: Link; idle?: ReturnType<typeof setTimeout> };

const owners = new Map<string, Owner>();

async function drop(sessionID: string, owner = owners.get(sessionID)) {
  if (!owner) return;
  clearTimeout(owner.idle);
  if (owners.get(sessionID) === owner) owners.delete(sessionID);
  owner.link?.close();
  await owner.agent.close();
}

export const closeAll = () => Promise.all([...owners.keys()].map((id) => drop(id)));

/** OpenChamber's tools for the chat's agy session, when OpenCode lists them; a chat works without them. */
async function bridge(runtime: Runtime, sessionID: string) {
  if (!runtime.tools) return undefined;
  const chat = { sessionID, tools: runtime.tools, permission: runtime.permission, offered: () => runtime.offered.get(sessionID) };
  try {
    const systemPrompt = await guidance(chat);
    if (!systemPrompt) return undefined;
    return { link: await register(chat), systemPrompt };
  } catch (error) {
    debug('bridge.unavailable', error);
    return undefined;
  }
}

async function open(runtime: Runtime, sessionID: string, cwd: string, signal: AbortSignal, resume?: string) {
  const handlers: Handlers = { update: () => {}, permission: cancelled };
  const tools = await bridge(runtime, sessionID);
  let agent: Agent;
  try {
    agent = await connect(cwd, handlers, AbortSignal.any([signal, AbortSignal.timeout(SETUP_MS)]), resume ? { sessionId: resume } : undefined, {
      mcpServers: tools ? [tools.link.server] : [],
      systemPrompt: tools?.systemPrompt,
    });
  } catch (error) {
    tools?.link.close();
    throw error;
  }
  const owner: Owner = { agent, cwd, handlers, busy: false, link: tools?.link };
  owners.set(sessionID, owner);
  void agent.closed.then(() => drop(sessionID, owner)).catch(() => {});
  return owner;
}

const readMapping = (value: unknown): Mapping | undefined =>
  isRecord(value) && typeof value.acpSessionId === 'string' && typeof value.cwd === 'string' && typeof value.cursor === 'string'
    ? { acpSessionId: value.acpSessionId, cwd: value.cwd, cursor: value.cursor }
    : undefined;

const errorText = (error: unknown) => {
  const message = error instanceof Error ? error.message : isRecord(error) && typeof error.message === 'string' ? error.message : String(error);
  return message.startsWith('Antigravity') ? message : `Antigravity: ${message}`;
};

export class AntigravityModel implements LanguageModelV3 {
  readonly specificationVersion = 'v3';
  readonly provider = PROVIDER_ID;
  readonly supportedUrls = {};

  constructor(
    readonly modelId: string,
    private readonly runtime: Runtime,
  ) {}

  async doGenerate(): Promise<never> {
    throw new Error('Antigravity models only stream');
  }

  async doStream(options: LanguageModelV3CallOptions): Promise<LanguageModelV3StreamResult> {
    const abort = new AbortController();
    const signal = options.abortSignal ? AbortSignal.any([abort.signal, options.abortSignal]) : abort.signal;
    const settings = options.providerOptions?.[PROVIDER_ID];
    const acpModelID = isRecord(settings) && typeof settings.acpModelID === 'string' ? settings.acpModelID : this.modelId;
    const headers = options.headers ?? {};
    const sessionID = headers[SESSION_HEADER];
    const kind = headers[KIND_HEADER] ?? 'primary';
    let done = false;
    const stream = new ReadableStream<LanguageModelV3StreamPart>({
      start: (controller) => {
        const emit = (part: LanguageModelV3StreamPart) => {
          if (!done) controller.enqueue(part);
        };
        emit({ type: 'stream-start', warnings: [] });
        const run = sessionID && (kind === 'primary' || kind === 'compaction')
          ? this.turn({ sessionID, kind, acpModelID, options, emit, signal })
          : this.once({ acpModelID, options, emit, signal });
        run.then(
          () => {
            if (done) return;
            done = true;
            controller.close();
          },
          (error) => {
            debug('turn.failed', error);
            if (done) return;
            done = true;
            if (signal.aborted) controller.close();
            else controller.error(new Error(errorText(error)));
          },
        );
      },
      cancel: () => {
        done = true;
        abort.abort();
      },
    });
    return { stream };
  }

  /** A turn in a chat: continues the chat's agy session when it is the one that gave the last answer. */
  private async turn(input: {
    sessionID: string;
    kind: string;
    acpModelID: string;
    options: LanguageModelV3CallOptions;
    emit: (part: LanguageModelV3StreamPart) => void;
    signal: AbortSignal;
  }) {
    const { sessionID, signal, emit } = input;
    const runtime = this.runtime;
    const compaction = input.kind === 'compaction';
    const cwd = (await runtime.sessionDirectory(sessionID).catch(() => undefined)) ?? runtime.directory;
    const key = `session:${sessionID}`;
    const saved = readMapping(await runtime.storage.get(key).catch(() => undefined));
    const { prior, current, cursor, after } = split(input.options.prompt);
    const resumable = saved && saved.acpSessionId && cursor && saved.cursor === cursor && saved.cwd === cwd ? saved : undefined;

    let owner = owners.get(sessionID);
    if (owner?.busy) throw new Error('Antigravity is still working on the previous turn of this chat.');
    if (owner && (!resumable || owner.agent.sessionId !== resumable.acpSessionId || owner.cwd !== cwd)) {
      await drop(sessionID, owner);
      owner = undefined;
    }
    let fresh = !resumable;
    const start = async () => {
      if (owner) return owner;
      if (!resumable) return open(runtime, sessionID, cwd, signal);
      try {
        return await open(runtime, sessionID, cwd, signal, resumable.acpSessionId);
      } catch (error) {
        signal.throwIfAborted();
        if (error instanceof Error && error.name === 'AgyMissingError') throw error;
        fresh = true;
        return open(runtime, sessionID, cwd, signal);
      }
    };
    owner = await start();
    try {
      await owner.agent.select(input.acpModelID);
    } catch (error) {
      if (fresh || !invalidSession(error) || signal.aborted) throw error;
      await drop(sessionID, owner);
      fresh = true;
      owner = await open(runtime, sessionID, cwd, signal);
      await owner.agent.select(input.acpModelID);
    }

    debug('turn', { sessionID, kind: input.kind, model: input.acpModelID, fresh, cwd, history: (fresh ? prior : after).length, current: current.length });
    // Retired before dispatch: if this turn breaks halfway, the next one starts agy fresh rather than out of step.
    await runtime.storage.remove(key).catch(() => {});
    const turnCursor = randomUUID();
    const prompt = blocks(fresh ? prior : after, current, {
      image: owner.agent.image,
      instructions: fresh ? runtime.instructions.get(sessionID) : undefined,
    });
    if (compaction) prompt.push({ type: 'text', text: COMPACTION_NOTE });
    if (!prompt.length) throw new Error('There is nothing new to send to Antigravity.');

    const translate = translator({
      emit,
      cwd,
      cursor: turnCursor,
      signal,
      ask: asker(runtime.permission, { sessionID, agent: runtime.agents.get(sessionID), cwd }),
    });
    let snapshot: { used: number; size: number } | undefined;
    const agent = owner.agent;
    owner.handlers.update = ({ sessionId, update }: SessionNotification) => {
      if (sessionId !== agent.sessionId) return;
      if (update.sessionUpdate === 'usage_update') {
        snapshot = { used: update.used, size: update.size };
        return;
      }
      translate.update(update);
    };
    owner.handlers.permission = compaction ? cancelled : (request) => (request.sessionId === agent.sessionId ? translate.permission(request) : cancelled());
    if (owner.link && !compaction) {
      owner.link.turn = { agent: runtime.agents.get(sessionID), signal, claim: translate.claim, result: translate.result };
    }
    clearTimeout(owner.idle);
    owner.busy = true;
    const turnOwner = owner;
    let kill: ReturnType<typeof setTimeout> | undefined;
    const stop = () => {
      void agent.cancel().catch(() => {});
      kill = setTimeout(() => void drop(sessionID, turnOwner), 2_000);
    };
    signal.addEventListener('abort', stop, { once: true });
    let response;
    try {
      response = await agent.prompt(prompt);
    } finally {
      signal.removeEventListener('abort', stop);
      turnOwner.busy = false;
      turnOwner.handlers.update = () => {};
      turnOwner.handlers.permission = cancelled;
      if (turnOwner.link) turnOwner.link.turn = undefined;
      if (owners.get(sessionID) === turnOwner) turnOwner.idle = setTimeout(() => void drop(sessionID, turnOwner), IDLE_MS);
      turnOwner.idle?.unref?.();
    }
    clearTimeout(kill);
    translate.finish();
    if (snapshot && snapshot.size > 0) runtime.onContextLimit(input.acpModelID, snapshot.size);
    if (response.stopReason === 'refusal') throw new Error('Antigravity refused to answer.');
    // A compaction ends agy's session too: the next turn starts it fresh from OpenCode's summary.
    if (compaction) await drop(sessionID, turnOwner);
    else await runtime.storage.set(key, { acpSessionId: agent.sessionId, cwd, cursor: turnCursor } as never).catch(() => {});
    if (signal.aborted) return;
    emit({
      type: 'finish',
      finishReason: { unified: response.stopReason === 'max_tokens' ? 'length' : 'stop', raw: response.stopReason },
      usage: usage(response.usage, snapshot),
      providerMetadata: translate.meta,
    });
  }

  /** A request outside a chat (a stateless generation): one short-lived agy session, no tool approvals. */
  private async once(input: {
    acpModelID: string;
    options: LanguageModelV3CallOptions;
    emit: (part: LanguageModelV3StreamPart) => void;
    signal: AbortSignal;
  }) {
    const { system, prior, current } = split(input.options.prompt);
    const handlers: Handlers = { update: () => {}, permission: cancelled };
    const agent = await connect(this.runtime.directory, handlers, AbortSignal.any([input.signal, AbortSignal.timeout(SETUP_MS)]));
    try {
      await agent.select(input.acpModelID);
      const translate = translator({ emit: input.emit, cwd: this.runtime.directory, cursor: randomUUID(), signal: input.signal, ask: async () => false });
      handlers.update = ({ update }) => translate.update(update);
      const prompt = blocks(prior, current, { image: agent.image, instructions: system.join('\n\n') || undefined });
      const stop = () => void agent.cancel().catch(() => {});
      input.signal.addEventListener('abort', stop, { once: true });
      const response = await agent.prompt(prompt).finally(() => input.signal.removeEventListener('abort', stop));
      translate.finish();
      if (input.signal.aborted) return;
      input.emit({
        type: 'finish',
        finishReason: { unified: response.stopReason === 'max_tokens' ? 'length' : 'stop', raw: response.stopReason },
        usage: usage(response.usage, undefined),
      });
    } finally {
      await agent.close();
    }
  }
}

/** The working folder of an OpenCode session. */
export function sessionFolder(session: { location?: { directory?: string }; subpath?: string } | undefined) {
  const directory = session?.location?.directory;
  if (!directory) return undefined;
  return session.subpath ? path.join(directory, session.subpath) : directory;
}
