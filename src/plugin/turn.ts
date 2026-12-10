// One agy turn, streamed as an AI SDK answer: text, reasoning, and agy's own tool calls as provider-executed records.
// The answer always ends with "stop", so OpenCode never runs a tool on agy's behalf: agy keeps its own loop.
// Ported from OpenCode PR #68406 (session/acp/output.ts and turn.ts).
import type { RequestPermissionRequest, RequestPermissionResponse, SessionUpdate, ToolCallUpdate, Usage } from '@agentclientprotocol/sdk';
import type { LanguageModelV3StreamPart, LanguageModelV3Usage } from '@ai-sdk/provider';
import { isDeepStrictEqual } from 'node:util';
import { debug } from './debug.ts';
import { PROVIDER_ID } from './history.ts';
import {
  bridged,
  format,
  normalize,
  parseTodos,
  schemaRead,
  summarizeTodos,
  TODO_TOOL,
  type NormalizedTool,
  type ToolPermission,
  type ToolResult,
} from './tools.ts';

/** Asks OpenCode for permission; resolves true when allowed. */
export type Ask = (permission: ToolPermission, tool: ToolCallUpdate, signal: AbortSignal) => Promise<boolean>;

const cancelled = (): RequestPermissionResponse => ({ outcome: { outcome: 'cancelled' } });

const UNSUPPORTED_PERMISSION = '[Denied by OpenCode: this Antigravity action has no matching OpenCode permission, so it is denied by default.]';

// agy reports a bridged call over ACP while the call itself reaches the bridge over HTTP; either can come first.
const CLAIM_WAIT_MS = 2_000;

function mergeUpdate(current: ToolCallUpdate, next: ToolCallUpdate): ToolCallUpdate {
  return {
    ...current,
    ...next,
    ...(next.content == null && current.content != null ? { content: current.content } : {}),
    ...(next.rawOutput === undefined && current.rawOutput !== undefined ? { rawOutput: current.rawOutput } : {}),
    ...(next.rawInput === undefined && current.rawInput !== undefined ? { rawInput: current.rawInput } : {}),
  };
}

function samePermissionTarget(expected: ToolPermission, actual: ToolPermission | undefined) {
  if (!actual || expected.action !== actual.action) return false;
  if (expected.action === 'edit' && actual.action === 'edit') {
    if (!isDeepStrictEqual(expected.paths, actual.paths)) return false;
    return expected.files.length === 0 || isDeepStrictEqual(expected.files, actual.files);
  }
  return isDeepStrictEqual(expected, actual);
}

type Entry = NormalizedTool & {
  id: string;
  update: ToolCallUpdate;
  emitted: boolean;
  settled: boolean;
  unsupported: boolean;
  /** An OpenChamber tool agy called through the bridge: published once the call reaches the bridge, with its input. */
  bridge?: { claimed: boolean };
  /** agy reading the schema it cached for a bridged tool: plumbing the chat does not show. */
  hidden?: boolean;
};

type Waiter = { tool: string; input: Record<string, unknown>; take: (entry: Entry) => void };

/** Translates ACP session updates into stream parts, and answers agy's permission requests through `ask`. */
export function translator(options: {
  emit: (part: LanguageModelV3StreamPart) => void;
  ask: Ask;
  cwd: string;
  cursor: string;
  signal: AbortSignal;
}) {
  const { emit, cwd, signal } = options;
  const meta = { [PROVIDER_ID]: { cursor: options.cursor } };
  const tools = new Map<string, Entry>();
  let active: { type: 'text' | 'reasoning'; id: string } | undefined;
  let counter = 0;
  const nextID = () => `${options.cursor}:${++counter}`;

  const end = () => {
    if (!active) return;
    emit({ type: active.type === 'text' ? 'text-end' : 'reasoning-end', id: active.id, providerMetadata: meta });
    active = undefined;
  };

  // A call is published once agy starts it or asks about it, so its input is complete; it never changes after that.
  const publish = (entry: Entry) => {
    if (entry.emitted) return;
    end();
    entry.emitted = true;
    emit({
      type: 'tool-call',
      toolCallId: entry.id,
      toolName: entry.name,
      input: JSON.stringify(entry.input),
      providerExecuted: true,
      providerMetadata: meta,
    });
  };

  const settle = (entry: Entry, outcome?: ToolResult) => {
    publish(entry);
    entry.settled = true;
    const result = outcome ?? format(entry.name, entry.update, entry.input, cwd);
    const text = entry.unsupported ? [result.text, UNSUPPORTED_PERMISSION].filter(Boolean).join('\n') : result.text;
    emit({
      type: 'tool-result',
      toolCallId: entry.id,
      toolName: entry.name,
      result: text || '(no output)',
      isError: result.failed,
      providerMetadata: meta,
    });
  };

  // Bridged calls that reached the bridge before agy reported them, and those that got a record of their own.
  const waiters: Waiter[] = [];
  const orphans: Entry[] = [];

  /** The record a bridged call joins: agy's report of it, matched by tool and, when agy reports them, arguments. */
  const unclaimed = (tool: string, input: Record<string, unknown>) => {
    let first: Entry | undefined;
    for (const entry of tools.values()) {
      if (!entry.bridge || entry.bridge.claimed || entry.settled || entry.name !== tool) continue;
      if (isDeepStrictEqual(entry.input, input)) return entry;
      first ??= entry;
    }
    return first;
  };

  const take = (entry: Entry, input: Record<string, unknown>) => {
    entry.bridge = { claimed: true };
    entry.input = input;
    publish(entry);
    return entry.id;
  };

  const orphan = (tool: string, input: Record<string, unknown>) => {
    const entry: Entry = { id: nextID(), name: tool, input, update: { toolCallId: '' }, emitted: false, settled: false, unsupported: false };
    orphans.push(entry);
    return entry;
  };

  const tool = (update: ToolCallUpdate) => {
    let entry = tools.get(update.toolCallId);
    if (!entry) {
      const normalized = normalize(update, cwd);
      const call = bridged(update);
      const waiter = call && waiters.find((item) => item.tool === normalized.name);
      const adopted = call && !waiter ? orphans.find((item) => item.name === normalized.name) : undefined;
      if (adopted) {
        // A call that already has its record: agy's report joins it.
        orphans.splice(orphans.indexOf(adopted), 1);
        adopted.update = update;
        entry = adopted;
      } else {
        entry = {
          id: nextID(),
          ...normalized,
          update,
          emitted: false,
          settled: false,
          unsupported: false,
          ...(call ? { bridge: { claimed: false } } : {}),
          ...(schemaRead(update) ? { hidden: true } : {}),
        };
      }
      tools.set(update.toolCallId, entry);
      if (waiter) {
        waiters.splice(waiters.indexOf(waiter), 1);
        waiter.take(entry);
      }
    } else if (!entry.settled) {
      entry.update = mergeUpdate(entry.update, update);
      // Until it is published, the call follows what agy fills in.
      if (!entry.emitted) Object.assign(entry, normalize(entry.update, cwd));
    }
    if (entry.settled || entry.hidden) return entry;
    const status = entry.update.status;
    if (status === 'completed' || status === 'failed') settle(entry);
    // A bridged call waits for the bridge, which knows its input.
    else if (status === 'in_progress' && !entry.bridge) publish(entry);
    return entry;
  };

  const text = (type: 'text' | 'reasoning', delta: string) => {
    if (active?.type !== type) {
      end();
      active = { type, id: nextID() };
      emit({ type: type === 'text' ? 'text-start' : 'reasoning-start', id: active.id });
    }
    emit({ type: type === 'text' ? 'text-delta' : 'reasoning-delta', id: active.id, delta });
  };

  return {
    update(update: SessionUpdate) {
      if (signal.aborted) return;
      switch (update.sessionUpdate) {
        case 'tool_call':
        case 'tool_call_update':
          tool(update);
          return;
        case 'plan': {
          const todos = parseTodos(update.entries.map((item) => ({ title: item.content, status: item.status })));
          if (!todos?.length) return;
          end();
          const id = nextID();
          emit({ type: 'tool-call', toolCallId: id, toolName: TODO_TOOL, input: JSON.stringify({ todos }), providerExecuted: true, providerMetadata: meta });
          emit({ type: 'tool-result', toolCallId: id, toolName: TODO_TOOL, result: summarizeTodos(todos), providerMetadata: meta });
          return;
        }
        case 'agent_message_chunk':
        case 'agent_thought_chunk':
          if (update.content.type !== 'text' || !update.content.text) return;
          text(update.sessionUpdate === 'agent_message_chunk' ? 'text' : 'reasoning', update.content.text);
          return;
      }
    },

    async permission(request: RequestPermissionRequest): Promise<RequestPermissionResponse> {
      debug('agy.permission', { tool: request.toolCall.toolCallId, kind: request.toolCall.kind, name: request.toolCall.name, options: request.options.map((option) => option.kind) });
      if (signal.aborted) return cancelled();
      // OpenCode owns lasting permission rules; agy only ever gets a one-time answer.
      const allow = request.options.find((option) => option.kind === 'allow_once');
      const reject = request.options.find((option) => option.kind === 'reject_once');
      const rejected = (): RequestPermissionResponse =>
        reject ? { outcome: { outcome: 'selected', optionId: reject.optionId } } : cancelled();
      const existing = tools.get(request.toolCall.toolCallId);
      const entry = existing ?? tool(request.toolCall);
      if (entry.settled) return cancelled();
      // A bridged call answers to OpenCode's rules once it reaches the bridge, and the schema agy cached for one is the
      // bridge's own, so neither needs an answer from the user here.
      if (entry.bridge || entry.hidden) return allow ? { outcome: { outcome: 'selected', optionId: allow.optionId } } : cancelled();
      const candidate = existing ? mergeUpdate(entry.update, request.toolCall) : entry.update;
      const translated = normalize(candidate, cwd);
      if (!entry.emitted) {
        entry.update = candidate;
        Object.assign(entry, translated);
      }
      const sameKind = entry.update.kind == null || request.toolCall.kind == null || request.toolCall.kind === entry.update.kind;
      // A published call never changes: never approve a different operation, target or diff under its ID.
      const matches =
        translated.name === entry.name &&
        isDeepStrictEqual(translated.input, entry.input) &&
        (entry.permission === undefined ? sameKind : samePermissionTarget(entry.permission, translated.permission));
      publish(entry);
      if (!matches || !translated.permission) {
        entry.unsupported = true;
        return rejected();
      }
      if (!allow) return cancelled();
      const approved = { name: translated.name, input: translated.input, permission: translated.permission };
      const allowed = await options.ask(translated.permission, entry.update, signal).catch(() => false);
      if (signal.aborted || entry.settled) return cancelled();
      if (!allowed) return rejected();
      const now = normalize(mergeUpdate(entry.update, request.toolCall), cwd);
      if (now.name !== approved.name || !isDeepStrictEqual(now.input, approved.input) || !isDeepStrictEqual(now.permission, approved.permission)) {
        entry.unsupported = true;
        return cancelled();
      }
      return { outcome: { outcome: 'selected', optionId: allow.optionId } };
    },

    /**
     * The chat record of a call that reached the bridge, published with the call's input: agy's report of the call
     * when there is one, else a record of its own. Resolves to the record's ID, which the call runs under.
     */
    claim(tool: string, input: Record<string, unknown>): Promise<string> {
      const found = unclaimed(tool, input);
      if (found) return Promise.resolve(take(found, input));
      return new Promise((resolve) => {
        const waiter: Waiter = {
          tool,
          input,
          take: (entry) => {
            clearTimeout(timer);
            resolve(take(entry, input));
          },
        };
        const timer = setTimeout(() => {
          waiters.splice(waiters.indexOf(waiter), 1);
          resolve(take(orphan(tool, input), input));
        }, CLAIM_WAIT_MS);
        waiters.push(waiter);
      });
    },

    /** Settles a bridged call's record with what the tool returned. */
    result(id: string, text: string, failed: boolean) {
      const entry = [...tools.values(), ...orphans].find((item) => item.id === id);
      if (!entry || entry.settled || signal.aborted) return;
      settle(entry, { text, failed });
    },

    /** Closes open text and fails calls agy never finished. */
    finish() {
      end();
      for (const waiter of waiters.splice(0)) waiter.take(orphan(waiter.tool, waiter.input));
      for (const entry of new Set([...tools.values(), ...orphans])) {
        if (entry.settled || entry.hidden) continue;
        publish(entry);
        entry.settled = true;
        emit({
          type: 'tool-result',
          toolCallId: entry.id,
          toolName: entry.name,
          result: 'Antigravity reported no result for this step.',
          isError: true,
          providerMetadata: meta,
        });
      }
    },
    meta,
  };
}

/**
 * Token counts for the finish part. ACP usage can sum every internal step of a turn, while usage_update.used is the
 * context window's occupancy, which is what OpenCode's context meter means; scale the input side down to it.
 */
export function usage(reported: Usage | null | undefined, snapshot: { used: number; size: number } | undefined): LanguageModelV3Usage {
  const output = Math.max(0, reported?.outputTokens ?? 0);
  const reasoning = Math.max(0, reported?.thoughtTokens ?? 0);
  let input = Math.max(0, reported?.inputTokens ?? 0);
  let read = Math.max(0, reported?.cachedReadTokens ?? 0);
  let write = Math.max(0, reported?.cachedWriteTokens ?? 0);
  if (!reported && snapshot) {
    input = Math.max(0, Math.floor(snapshot.used));
    read = 0;
    write = 0;
  } else if (snapshot && Number.isFinite(snapshot.used) && snapshot.used >= 0 && input + read + write > 0) {
    const target = Math.max(0, Math.floor(snapshot.used) - output);
    const prompt = input + read + write;
    if (target < prompt) {
      const ratio = target / prompt;
      read = Math.round(read * ratio);
      write = Math.min(target - read, Math.round(write * ratio));
      input = Math.max(0, target - read - write);
    }
  }
  return {
    inputTokens: { total: input + read + write, noCache: input, cacheRead: read, cacheWrite: write },
    outputTokens: { total: output, text: Math.max(0, output - reasoning), reasoning },
  };
}
