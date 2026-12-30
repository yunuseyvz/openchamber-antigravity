// The ACP client side of one `agy acp` process: spawn, handshake, session, model selection, prompt, cancel, close.
// Ported from OpenCode PR #68406 (session/acp/connection.ts and the Antigravity adapter's model selection).
import type {
  Client,
  ContentBlock,
  McpServer,
  PromptResponse,
  SessionConfigOption,
  SessionNotification,
  RequestPermissionRequest,
  RequestPermissionResponse,
} from '@agentclientprotocol/sdk';
import { ClientSideConnection, ndJsonStream } from '@agentclientprotocol/sdk';
import { spawn } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Writable } from 'node:stream';
import { isRecord } from './tools.ts';

const CLOSE_TIMEOUT_MS = 2_000;

export type Handlers = {
  update: (notification: SessionNotification) => void;
  permission: (request: RequestPermissionRequest) => Promise<RequestPermissionResponse>;
};

export type Choice = { id: string; name: string };

export type Agent = Awaited<ReturnType<typeof connect>>;

export class AgyMissingError extends Error {
  constructor() {
    super('The Antigravity CLI (agy) was not found. Install it from https://antigravity.google/download, then run agy in a terminal once to sign in.');
    this.name = 'AgyMissingError';
  }
}

const isExecutable = (file: string) => {
  try {
    accessSync(file, constants.X_OK);
    return true;
  } catch {
    return false;
  }
};

/** OpenCode's PATH often lacks ~/.local/bin, where the agy installer puts the CLI. */
export function findAgy(): string | undefined {
  // Another build of the CLI, or a test double that speaks ACP.
  const override = process.env.OPENCHAMBER_ANTIGRAVITY_AGY;
  if (override) return isExecutable(override) ? override : undefined;
  const dirs = (process.env.PATH ?? '').split(path.delimiter).filter(Boolean);
  dirs.push(path.join(os.homedir(), '.local', 'bin'));
  for (const dir of dirs) {
    const file = path.join(dir, process.platform === 'win32' ? 'agy.exe' : 'agy');
    if (isExecutable(file)) return file;
  }
  return undefined;
}

/** Whether agy is installed and signed in, by the exit code of its own status command; its output is never read. */
export function signedIn(): Promise<boolean> {
  const agy = findAgy();
  if (!agy) return Promise.resolve(false);
  return new Promise((resolve) => {
    const child = spawn(agy, ['login', '--status'], { stdio: 'ignore', windowsHide: true, timeout: 15_000 });
    child.once('error', () => resolve(false));
    child.once('close', (code) => resolve(code === 0));
  });
}

type LegacyModels = { currentModelId: string; availableModels: { modelId: string; name: string }[] };

const isLegacyModels = (value: unknown): value is LegacyModels =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as LegacyModels).currentModelId === 'string' &&
  Array.isArray((value as LegacyModels).availableModels);

function choices(option: SessionConfigOption | undefined): Choice[] {
  if (option?.type !== 'select') return [];
  return option.options
    .flatMap((item) => ('options' in item ? item.options : [item]))
    .map((item) => ({ id: item.value, name: item.name }));
}

/** What a chat's session gets on top of agy's own setup, through agy's supported extension points. */
export type Extensions = {
  /** MCP servers for this session only; agy does not keep them with the conversation. */
  mcpServers?: McpServer[];
  /** Text agy appends to its system prompt (`_meta.antigravity.systemPrompt.append`). */
  systemPrompt?: string;
};

/**
 * Starts `agy acp` in `cwd` and opens a session: resumes `resume.sessionId` when given, else a new one.
 * The process is killed on `signal` during setup, and by `close()` afterwards.
 */
export async function connect(
  cwd: string,
  handlers: Handlers,
  signal: AbortSignal,
  resume?: { sessionId: string },
  extensions: Extensions = {},
) {
  const agy = findAgy();
  if (!agy) throw new AgyMissingError();
  signal.throwIfAborted();
  const child = spawn(agy, ['acp'], {
    cwd,
    stdio: ['pipe', 'pipe', 'ignore'],
    detached: process.platform !== 'win32',
    windowsHide: true,
  });
  const exited = Promise.withResolvers<never>();
  const reaped = new Promise<void>((resolve) => child.once('close', () => resolve()));
  child.once('error', (cause) => exited.reject(new Error(`Cannot start agy acp: ${cause.message}`)));
  child.once('exit', (code, sig) => exited.reject(new Error(`agy acp exited (${code ?? sig})`)));
  // The child can exit while no request is outstanding.
  void exited.promise.catch(() => {});

  const stop = () => {
    child.stdin.destroy();
    child.stdout.destroy();
    if (!child.pid) return;
    try {
      // The process group, so tools agy started go too.
      if (process.platform === 'win32') child.kill('SIGKILL');
      else process.kill(-child.pid, 'SIGKILL');
    } catch {
      // already gone
    }
  };
  let closing: Promise<void> | undefined;
  const close = () =>
    (closing ??= (async () => {
      stop();
      let timer: ReturnType<typeof setTimeout> | undefined;
      await Promise.race([
        reaped,
        new Promise<void>((resolve) => {
          timer = setTimeout(resolve, CLOSE_TIMEOUT_MS);
          timer.unref?.();
        }),
      ]);
      clearTimeout(timer);
    })());

  const stdout = new ReadableStream<Uint8Array>({
    start(controller) {
      child.stdout.on('data', (chunk: Buffer) => controller.enqueue(new Uint8Array(chunk)));
      child.stdout.once('end', () => controller.close());
      child.stdout.once('error', (error) => controller.error(error));
    },
    cancel() {
      child.stdout.destroy();
    },
  });
  const stream = ndJsonStream(Writable.toWeb(child.stdin) as WritableStream<Uint8Array>, stdout);
  const client: Client = {
    requestPermission: (request) => handlers.permission(request),
    sessionUpdate: async (notification) => handlers.update(notification),
  };
  const connection = new ClientSideConnection(() => client, stream);
  const rpc = <T>(request: Promise<T>) => Promise.race([exited.promise, request]);
  const interrupt = () => stop();
  signal.addEventListener('abort', interrupt, { once: true });
  try {
    const initialized = await rpc(
      connection.initialize({
        protocolVersion: 1,
        clientCapabilities: {},
        clientInfo: { name: 'openchamber-antigravity', title: 'OpenChamber', version: '0.1.0' },
      }),
    );
    if (initialized.protocolVersion !== 1) throw new Error('agy does not speak ACP protocol version 1');
    const capabilities = initialized.agentCapabilities;
    // agy reaches MCP servers over HTTP only when it says so; it takes appended system prompt text the same way.
    const mcpServers = capabilities?.mcpCapabilities?.http ? (extensions.mcpServers ?? []) : [];
    const antigravity = isRecord(capabilities?._meta) && isRecord(capabilities._meta.antigravity) ? capabilities._meta.antigravity : undefined;
    const append = mcpServers.length && extensions.systemPrompt && isRecord(antigravity?.systemPrompt) && antigravity.systemPrompt.append === true;
    const setup = { cwd, mcpServers, ...(append ? { _meta: { antigravity: { systemPrompt: { append: extensions.systemPrompt } } } } : {}) };
    const session = resume
      ? {
          ...(await rpc(
            capabilities?.sessionCapabilities?.resume
              ? connection.resumeSession({ ...setup, sessionId: resume.sessionId })
              : capabilities?.loadSession
                ? connection.loadSession({ ...setup, sessionId: resume.sessionId })
                : Promise.reject(new Error('agy cannot restore sessions')),
          )),
          sessionId: resume.sessionId,
        }
      : await rpc(connection.newSession(setup));
    signal.throwIfAborted();
    const sessionId = session.sessionId;

    // agy publishes exact model/effort combinations through the legacy model list; newer agents use a config option.
    const option = session.configOptions?.find((entry) => entry.category === 'model');
    const legacyModels = 'models' in session && isLegacyModels(session.models) ? session.models : undefined;
    const legacy = legacyModels !== undefined || option?.type !== 'select';
    const models: Choice[] =
      legacyModels?.availableModels.map((model) => ({ id: model.modelId, name: model.name })) ?? choices(option);
    let current = legacyModels?.currentModelId ?? (option?.type === 'select' ? option.currentValue : undefined);

    return {
      sessionId,
      models,
      legacy,
      image: capabilities?.promptCapabilities?.image === true,
      current: () => current,
      closed: Promise.race([connection.closed, reaped]),
      close,
      async select(id: string) {
        if (current === id) return;
        if (models.length && !models.some((model) => model.id === id)) {
          throw new Error(`Antigravity does not offer model ${id} on this account.`);
        }
        if (legacy) {
          await rpc(connection.extMethod('session/set_model', { sessionId, modelId: id }));
        } else if (option?.type === 'select') {
          const selected = await rpc(connection.setSessionConfigOption({ sessionId, configId: option.id, value: id }));
          const next = selected.configOptions.find((entry) => entry.id === option.id);
          if (next?.type !== 'select' || next.currentValue !== id) throw new Error(`agy did not select model ${id}`);
        } else {
          throw new Error('agy offers no model selection');
        }
        current = id;
      },
      prompt: (prompt: ContentBlock[]): Promise<PromptResponse> => rpc(connection.prompt({ sessionId, prompt })),
      cancel: () => rpc(connection.cancel({ sessionId })),
    };
  } catch (cause) {
    await close();
    if (signal.aborted) throw signal.reason instanceof Error ? signal.reason : new Error('Cancelled');
    throw cause instanceof Error ? cause : new Error(String(cause));
  } finally {
    signal.removeEventListener('abort', interrupt);
  }
}
