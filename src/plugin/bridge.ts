// OpenChamber's own tools for agy: a local MCP server that agy reaches through its supported MCP client.
// agy keeps its loop and its own tools. A call runs the tool OpenChamber registered in OpenCode, for the chat
// it came from and under that chat's OpenCode permission rules. OpenCode's own tools are never offered.
import type { McpServer } from '@agentclientprotocol/sdk';
import { randomBytes } from 'node:crypto';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { debug } from './debug.ts';
import type { PermissionApi } from './permission.ts';
import { BRIDGE_SERVER, isRecord } from './tools.ts';

const PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26'];
const MAX_BODY = 8 * 1024 * 1024;
// Workflow agents hand over their answers with these; a chat only gets them when OpenCode offers them to it.
const WORKFLOW_ONLY = new Set(['openchamber_report', 'openchamber_workflow_answer']);
// The chat draws a page from the metadata OpenChamber's tool leaves on the call's record, and OpenCode keeps that only
// for calls it ran itself, never for calls agy ran (OpenCode 2.5.1, OpenChamber 2.9.1): a page agy showed would not appear.
const UNDRAWN = new Set(['openchamber_render']);

/** A tool another plugin registered, as OpenCode's plugin API lists it: the definition the plugin added. */
export type RegisteredTool = {
  name: string;
  description?: string;
  /** JSON Schema of the tool's input. */
  input?: unknown;
  inputSchema?: unknown;
  options?: { codemode?: boolean };
  execute: (input: unknown, context: Record<string, unknown>) => Promise<unknown>;
};

export type ToolApi = { list: () => Promise<readonly RegisteredTool[]> };

/** What a running turn lends the bridge: the chat record a call belongs to, and where its result goes. */
export type TurnLink = {
  agent?: string;
  signal: AbortSignal;
  claim: (tool: string, input: Record<string, unknown>) => Promise<string>;
  result: (id: string, text: string, failed: boolean) => void;
};

export type Link = {
  /** The server entry for ACP's `session/new`, `session/resume` and `session/load`. */
  server: McpServer;
  /** Set while a turn of this chat runs. */
  turn?: TurnLink;
  close: () => void;
};

export type Chat = {
  sessionID: string;
  tools: ToolApi;
  permission: PermissionApi;
  /** The tools OpenCode put in the chat's last request, when it put any there. */
  offered: () => ReadonlySet<string> | undefined;
};

type Binding = Chat & { link: Link };

const bindings = new Map<string, Binding>();
let listening: Promise<number> | undefined;
let server: http.Server | undefined;

const isOpenChamberTool = (name: string) => name === 'openchamber' || name.startsWith('openchamber_');

/** OpenChamber's tools for a chat: all of them except pages, and the workflow ones OpenCode does not offer this chat. */
async function offered(chat: Chat) {
  const tools = await chat.tools.list();
  const names = chat.offered();
  return tools.filter((tool) => typeof tool.name === 'string' && isOpenChamberTool(tool.name) && !UNDRAWN.has(tool.name) && (!WORKFLOW_ONLY.has(tool.name) || names?.has(tool.name)));
}

function schema(tool: RegisteredTool) {
  const input = [tool.input, tool.inputSchema].find((value) => isRecord(value) && value.type === 'object');
  if (input) return input;
  debug('bridge.schema', { tool: tool.name, keys: Object.keys(tool) });
  return { type: 'object', properties: {}, additionalProperties: true };
}

/** The first sentence of a tool's description, for the list in agy's system prompt. */
function summary(description: string | undefined) {
  const text = (description ?? '').replace(/\s+/g, ' ').trim();
  const end = text.search(/[.:](\s|$)/);
  const first = end > 0 ? text.slice(0, end) : text;
  return first.length > 160 ? `${first.slice(0, 157)}…` : first;
}

/** The text a tool's result carries: OpenChamber's tools answer `{ content, metadata }`. */
function textOf(result: unknown): string {
  if (typeof result === 'string') return result;
  if (isRecord(result)) {
    if (typeof result.content === 'string') return result.content;
    if (typeof result.output === 'string') return result.output;
    if (Array.isArray(result.content)) {
      return result.content
        .map((part) => (isRecord(part) && typeof part.text === 'string' ? part.text : ''))
        .filter(Boolean)
        .join('\n');
    }
  }
  return JSON.stringify(result) ?? '';
}

const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error));

type Message = { jsonrpc?: string; id?: string | number | null; method?: string; params?: unknown };

/** The calls agy has in flight, by connection token and JSON-RPC id, so `notifications/cancelled` can stop one. */
const inflight = new Map<string, AbortController>();

async function call(binding: Binding, id: string | number, params: unknown, signal: AbortSignal) {
  const name = isRecord(params) && typeof params.name === 'string' ? params.name : '';
  const input = isRecord(params) && isRecord(params.arguments) ? params.arguments : {};
  const fail = (text: string) => ({ content: [{ type: 'text', text }], isError: true });
  const turn = binding.link.turn;
  if (!turn) return fail('This OpenChamber chat is not running an Antigravity turn, so its tools are not available right now.');
  const tool = (await offered(binding)).find((entry) => entry.name === name);
  if (!tool) return fail(`OpenChamber has no tool named ${name} for this chat.`);
  const callSignal = AbortSignal.any([signal, turn.signal]);
  const started = Date.now();
  // The chat record this call belongs to; OpenChamber ties pages, cards and approvals to its ID.
  const callID = await turn.claim(name, input);
  try {
    await binding.permission.assert({
      sessionID: binding.sessionID,
      ...(turn.agent ? { agent: turn.agent } : {}),
      action: name,
      resources: ['*'],
      save: ['*'],
      metadata: { antigravity: `${binding.sessionID}:${callID}`, input },
    });
  } catch (error) {
    debug('bridge.refused', { tool: name, error: errorText(error) });
    const text = `OpenCode did not allow ${name} in this chat: a permission rule or the user refused it.`;
    turn.result(callID, text, true);
    return fail(text);
  }
  try {
    const result = await tool.execute(input, {
      sessionID: binding.sessionID,
      id: callID,
      ...(turn.agent ? { agent: turn.agent } : {}),
      codemode: false,
      signal: callSignal,
      progress: async () => {},
    });
    const text = textOf(result) || '(no output)';
    debug('bridge.call', { tool: name, rpc: id, ms: Date.now() - started });
    turn.result(callID, text, false);
    return { content: [{ type: 'text', text }] };
  } catch (error) {
    const text = callSignal.aborted ? `${name} was stopped.` : `${name} failed: ${errorText(error)}`;
    debug('bridge.failed', { tool: name, rpc: id, error: errorText(error) });
    turn.result(callID, text, true);
    return fail(text);
  }
}

async function answer(token: string, binding: Binding, message: Message, signal: AbortSignal): Promise<object | undefined> {
  const { id, method, params } = message;
  if (id === undefined || id === null) {
    if (method === 'notifications/cancelled' && isRecord(params) && (typeof params.requestId === 'string' || typeof params.requestId === 'number')) {
      inflight.get(`${token}:${params.requestId}`)?.abort();
    }
    return undefined;
  }
  const result = (value: object) => ({ jsonrpc: '2.0', id, result: value });
  switch (method) {
    case 'initialize': {
      const requested = isRecord(params) && typeof params.protocolVersion === 'string' ? params.protocolVersion : '';
      return result({
        protocolVersion: PROTOCOLS.includes(requested) ? requested : PROTOCOLS[0],
        capabilities: { tools: {} },
        serverInfo: { name: BRIDGE_SERVER, title: 'OpenChamber', version: '1.1.0' },
      });
    }
    case 'ping':
      return result({});
    case 'tools/list': {
      const tools = await offered(binding);
      return result({
        tools: tools.map((tool) => ({
          name: tool.name,
          description: tool.description ?? '',
          inputSchema: schema(tool),
          // The tools OpenCode keeps out of Code Mode are the ones a chat reaches for directly; agy loads the rest on demand.
          ...(tool.options?.codemode === true ? {} : { _meta: { 'antigravity/alwaysLoad': true } }),
        })),
      });
    }
    case 'tools/call': {
      const key = `${token}:${id}`;
      const controller = new AbortController();
      inflight.set(key, controller);
      try {
        return result(await call(binding, id, params, AbortSignal.any([signal, controller.signal])));
      } finally {
        inflight.delete(key);
      }
    }
    default:
      return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
  }
}

async function handle(request: http.IncomingMessage, response: http.ServerResponse) {
  const token = /^Bearer (\S+)$/.exec(request.headers.authorization ?? '')?.[1];
  const binding = token ? bindings.get(token) : undefined;
  if (!token || !binding) return void response.writeHead(401).end();
  if (request.method !== 'POST') return void response.writeHead(405, { allow: 'POST' }).end();
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY) return void response.writeHead(413).end();
    chunks.push(chunk);
  }
  let message: Message;
  try {
    message = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    response.writeHead(400, { 'content-type': 'application/json' });
    return void response.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }));
  }
  if (!isRecord(message) || Array.isArray(message)) {
    response.writeHead(400, { 'content-type': 'application/json' });
    return void response.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid request' } }));
  }
  // agy closes the connection when it gives up on a call: the call stops too.
  const gone = new AbortController();
  response.once('close', () => {
    if (!response.writableFinished) gone.abort();
  });
  const reply = await answer(token, binding, message, gone.signal).catch((error) => ({
    jsonrpc: '2.0',
    id: message.id ?? null,
    error: { code: -32603, message: errorText(error) },
  }));
  if (!reply) return void response.writeHead(202).end();
  if (gone.signal.aborted) return;
  response.writeHead(200, { 'content-type': 'application/json' });
  response.end(JSON.stringify(reply));
}

function listen() {
  return (listening ??= new Promise<number>((resolve, reject) => {
    const created = http.createServer((request, response) => {
      handle(request, response).catch((error) => {
        debug('bridge.error', error);
        if (!response.headersSent) response.writeHead(500);
        response.end();
      });
    });
    created.once('error', (error) => {
      listening = undefined;
      reject(error);
    });
    created.listen(0, '127.0.0.1', () => {
      server = created;
      // An idle bridge never keeps OpenCode running.
      created.unref();
      const port = (created.address() as AddressInfo).port;
      debug('bridge.listening', { port });
      resolve(port);
    });
  }));
}

/** Opens the bridge for the agy process of one chat. */
export async function register(chat: Chat): Promise<Link> {
  const port = await listen();
  const token = randomBytes(24).toString('base64url');
  const link: Link = {
    server: {
      type: 'http',
      name: BRIDGE_SERVER,
      url: `http://127.0.0.1:${port}/mcp`,
      headers: [{ name: 'Authorization', value: `Bearer ${token}` }],
    },
    close: () => {
      bindings.delete(token);
      for (const [key, controller] of inflight) if (key.startsWith(`${token}:`)) controller.abort();
    },
  };
  bindings.set(token, { ...chat, link });
  return link;
}

/** What agy is told about OpenChamber's tools, through its supported system prompt extension. */
export async function guidance(chat: Chat) {
  const list = await offered(chat);
  if (!list.length) return undefined;
  return [
    `OpenChamber, the app this chat runs in, gives you its own tools on the MCP server "${BRIDGE_SERVER}":`,
    ...list.map((tool) => `- ${tool.name}: ${summary(tool.description)}`),
    '',
    "OpenChamber's instructions in this chat are written for agents that call these tools from a Code Mode `execute` script. You have no such script: call the tools directly on the MCP server instead.",
    "OpenChamber does not draw pages you show, so you have no openchamber_render. Where its instructions call for a page, write a UI block (a fenced openui-lang block) in your reply instead: it draws data, and its Choice and Button fields bring the user's answer as the next message.",
    'An MCP call ends after 3 minutes. A secret card waits for the user inside the call, so use it only when the user is likely there to fill it in; otherwise ask in your reply and end your turn.',
  ].join('\n');
}

export function closeBridge() {
  for (const binding of bindings.values()) binding.link.close();
  bindings.clear();
  server?.close();
  server = undefined;
  listening = undefined;
}
