// Maps agy's ACP tool calls onto OpenCode's own tool names and inputs, so OpenCode draws them as its native records,
// and derives what OpenCode would ask permission for to do the same work.
// Ported from OpenCode PR #68406 (session/acp/tool.ts and the Antigravity adapter's tools.ts).
import type { ToolCallUpdate } from '@agentclientprotocol/sdk';
import { structuredPatch, formatPatch } from 'diff';
import path from 'node:path';

export type FileDiff = { file: string; patch: string; status: 'added' | 'modified'; additions: number; deletions: number };

export type ToolPermission =
  | { action: 'shell'; command: string; cwd?: string }
  | { action: 'webfetch'; url: string }
  | { action: 'read'; paths: string[] }
  | { action: 'edit'; paths: string[]; files: FileDiff[] };

export type NormalizedTool = { name: string; input: Record<string, unknown>; permission?: ToolPermission };

export type ToolResult = { text: string; failed: boolean };

export const TODO_TOOL = 'todowrite';

/** The MCP server through which agy reaches OpenChamber's tools (bridge.ts). */
export const BRIDGE_SERVER = 'openchamber';
const BRIDGE_PREFIX = `mcp_${BRIDGE_SERVER}_`;

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export function firstString(record: Record<string, unknown> | undefined, ...keys: string[]) {
  if (!record) return undefined;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.length > 0) return value;
  }
  return undefined;
}

function firstNumber(record: Record<string, unknown> | undefined, ...keys: string[]) {
  if (!record) return undefined;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
  }
  return undefined;
}

// Unmapped tools get a name that cannot collide with OpenCode's built-in renderers.
const builtinToolNames = new Set([
  'read', 'edit', 'write', 'patch', 'apply_patch', 'execute', 'shell', 'bash', 'grep', 'glob', 'list',
  'webfetch', 'websearch', 'subagent', 'task', 'question', 'skill', 'todowrite', 'todoread',
]);

const kindNames: Record<string, string> = {
  read: 'read_file',
  edit: 'edit_file',
  delete: 'delete_file',
  move: 'move_file',
  search: 'search_files',
  execute: 'run_command',
  fetch: 'fetch_url',
  other: 'agent_tool',
};

type Todo = { content: string; status: 'pending' | 'in_progress' | 'completed' | 'cancelled' };

function todoStatus(status: unknown): Todo['status'] {
  if (status === 'done' || status === 'completed') return 'completed';
  if (status === 'in_progress') return 'in_progress';
  if (status === 'skipped' || status === 'failed' || status === 'cancelled') return 'cancelled';
  return 'pending';
}

export function parseTodos(items: unknown): Todo[] | undefined {
  if (!Array.isArray(items)) return undefined;
  const todos: Todo[] = [];
  for (const item of items) {
    if (!isRecord(item)) continue;
    const content = firstString(item, 'title', 'content');
    if (content) todos.push({ content, status: todoStatus(item.status) });
  }
  return todos;
}

export function summarizeTodos(todos: readonly Todo[]) {
  const done = todos.filter((todo) => todo.status === 'completed').length;
  return [`${done}/${todos.length} done`, ...todos.map((todo) => `- [${todo.status === 'completed' ? 'x' : ' '}] ${todo.content}`)].join('\n');
}

export function extractText(content: ToolCallUpdate['content']) {
  if (!Array.isArray(content)) return undefined;
  const parts: string[] = [];
  for (const item of content) {
    if (!isRecord(item) || item.type !== 'content' || !isRecord(item.content)) continue;
    if (item.content.type === 'text' && typeof item.content.text === 'string') parts.push(item.content.text);
  }
  return parts.length ? parts.join('\n') : undefined;
}

/**
 * An OpenChamber tool agy called through the bridge: tools it loads on demand go through its `call_mcp_tool` with
 * their arguments, tools it loads up front are `mcp_openchamber_<tool>` and report only a summary.
 */
export function bridged(update: ToolCallUpdate): { tool: string; input?: Record<string, unknown> } | undefined {
  const name = update.name ?? '';
  const raw = isRecord(update.rawInput) ? update.rawInput : undefined;
  if (name === 'call_mcp_tool' && raw?.ServerName === BRIDGE_SERVER && typeof raw.ToolName === 'string' && raw.ToolName) {
    return { tool: raw.ToolName, input: isRecord(raw.Arguments) ? raw.Arguments : {} };
  }
  if (name.startsWith(BRIDGE_PREFIX) && name.length > BRIDGE_PREFIX.length) return { tool: name.slice(BRIDGE_PREFIX.length) };
  return undefined;
}

const SCHEMA_CACHE = new RegExp(`[\\\\/]\\.gemini[\\\\/][^\\\\/]+[\\\\/]mcp[\\\\/]${BRIDGE_SERVER}[\\\\/][^\\\\/]+\\.json$`);

/** agy reading the schema it cached for a bridged tool, before the first call of a tool it loads on demand. */
export function schemaRead(update: ToolCallUpdate) {
  if (update.kind !== 'read') return false;
  const raw = isRecord(update.rawInput) ? update.rawInput : undefined;
  const files = [firstString(raw, 'Path', 'path', 'AbsolutePath'), ...(update.locations ?? []).map((location) => location.path)].filter(
    (file): file is string => typeof file === 'string',
  );
  return files.length > 0 && files.every((file) => SCHEMA_CACHE.test(file));
}

function unmappedTool(update: ToolCallUpdate): NormalizedTool {
  const raw = isRecord(update.rawInput) ? update.rawInput : undefined;
  const base = update.name ?? (update.kind ? kindNames[update.kind] : undefined) ?? update.kind ?? 'agent_tool';
  const name = base.replace(/[^a-zA-Z0-9_-]/g, '_') || 'agent_tool';
  const lower = name.toLowerCase();
  return {
    name: builtinToolNames.has(lower) ? (kindNames[lower] ?? `agent_${name}`) : name,
    input: {
      ...(raw ?? {}),
      ...(update.title ? { title: update.title } : {}),
      ...(update.locations?.length ? { locations: update.locations } : {}),
      ...(raw === undefined && update.rawInput !== undefined ? { input: update.rawInput } : {}),
    },
  };
}

// Mapped tools keep only the fields of OpenCode's own tool, so stored inputs and renderers match native calls.
function translateTool(update: ToolCallUpdate): NormalizedTool {
  const raw = isRecord(update.rawInput) ? update.rawInput : undefined;
  const name = (update.name ?? '').toLowerCase();
  const title = update.title?.trim().toLowerCase() ?? '';
  const kind = update.kind;
  const locationPath = update.locations?.[0]?.path;

  // OpenChamber's own record: its name and input, so OpenChamber draws its pages and cards for it.
  const bridge = bridged(update);
  if (bridge) return { name: bridge.tool, input: bridge.input ?? {} };

  if (['run_command', 'shell', 'bash', 'execute_command'].includes(name) || kind === 'execute') {
    const command = firstString(raw, 'CommandLine', 'command', 'cmd') ?? (update.title?.trim() || undefined);
    const description = firstString(raw, 'toolSummary', 'description');
    const workdir = firstString(raw, 'Cwd', 'cwd', 'workdir');
    if (command) {
      return { name: 'shell', input: { command, ...(description ? { description } : {}), ...(workdir ? { workdir } : {}) } };
    }
  }

  if (['read_file', 'read', 'view_file'].includes(name) || kind === 'read') {
    const file = firstString(raw, 'Path', 'path', 'filePath', 'file_path', 'AbsolutePath') ?? locationPath;
    if (file) {
      const offset = firstNumber(raw, 'StartLine', 'offset', 'start_line');
      const endLine = firstNumber(raw, 'EndLine', 'end_line');
      const limit =
        firstNumber(raw, 'limit') ?? (offset !== undefined && endLine !== undefined && endLine >= offset ? endLine - offset + 1 : undefined);
      return {
        name: 'read',
        input: { path: file, ...(offset !== undefined ? { offset } : {}), ...(limit !== undefined ? { limit } : {}) },
      };
    }
  }

  if (['write_file', 'write_to_file', 'write', 'create_file'].includes(name)) {
    const file = firstString(raw, 'Path', 'TargetFile', 'path', 'filePath', 'file_path') ?? locationPath;
    if (file) {
      const content = firstString(raw, 'Content', 'CodeContent', 'content');
      return { name: 'write', input: { path: file, ...(content !== undefined ? { content } : {}) } };
    }
  }

  if (['edit_file', 'edit', 'replace_file_content', 'multi_replace_file_content'].includes(name) || kind === 'edit') {
    const file = firstString(raw, 'Path', 'TargetFile', 'path', 'filePath', 'file_path') ?? locationPath;
    if (file) {
      const oldString = firstString(raw, 'Target', 'TargetContent', 'oldString', 'old_string');
      const newString = firstString(raw, 'Replacement', 'ReplacementContent', 'newString', 'new_string');
      // A whole new file reported as an edit is a write.
      if (oldString === undefined && newString === undefined) {
        const content = firstString(raw, 'Content', 'CodeContent', 'content');
        if (content !== undefined) return { name: 'write', input: { path: file, content } };
      }
      return {
        name: 'edit',
        input: { path: file, ...(oldString !== undefined ? { oldString } : {}), ...(newString !== undefined ? { newString } : {}) },
      };
    }
  }

  if (['grep_search', 'grep', 'search_files'].includes(name) || kind === 'search') {
    const pattern = firstString(raw, 'Query', 'pattern', 'query');
    const dir = firstString(raw, 'SearchPath', 'path') ?? locationPath;
    if (pattern) return { name: 'grep', input: { pattern, ...(dir ? { path: dir } : {}) } };
  }

  if (['find_by_name', 'glob', 'list_dir'].includes(name)) {
    const pattern = firstString(raw, 'Pattern', 'pattern');
    const dir = firstString(raw, 'SearchDirectory', 'DirectoryPath', 'path') ?? locationPath;
    if (name === 'list_dir' && !pattern && dir) return { name: 'list', input: { path: dir } };
    if (pattern || dir) return { name: 'glob', input: { ...(pattern ? { pattern } : {}), ...(dir ? { path: dir } : {}) } };
  }

  if (['read_url_content', 'webfetch', 'fetch_url'].includes(name) || kind === 'fetch') {
    const url = firstString(raw, 'Url', 'url');
    if (url) return { name: 'webfetch', input: { url } };
  }

  if (['search_web', 'websearch'].includes(name)) {
    const query = firstString(raw, 'query', 'Query');
    if (query) return { name: 'websearch', input: { query } };
  }

  if (name === 'update_steps' || name === TODO_TOOL || title === 'update steps') {
    const todos = parseTodos(raw?.steps ?? raw?.todos);
    if (todos) return { name: TODO_TOOL, input: { todos } };
  }

  return unmappedTool(update);
}

export function relativeFile(file: string, cwd?: string) {
  if (!cwd || !path.isAbsolute(file)) return file;
  const relative = path.relative(cwd, file);
  return relative && !relative.startsWith('..') && !path.isAbsolute(relative) ? relative : file;
}

export function fileDiff(file: string, before: string, after: string, status: FileDiff['status']): FileDiff {
  const patch = structuredPatch(file, file, before, after);
  let additions = 0;
  let deletions = 0;
  for (const hunk of patch.hunks)
    for (const line of hunk.lines) {
      if (line[0] === '+') additions++;
      else if (line[0] === '-') deletions++;
    }
  return { file, patch: formatPatch(patch), status, additions, deletions };
}

function extractDiffs(content: ToolCallUpdate['content'], cwd?: string) {
  if (!Array.isArray(content)) return [];
  const files: FileDiff[] = [];
  for (const item of content) {
    if (!isRecord(item) || item.type !== 'diff') continue;
    if (typeof item.path !== 'string' || typeof item.newText !== 'string') continue;
    const oldText = typeof item.oldText === 'string' ? item.oldText : undefined;
    files.push(fileDiff(relativeFile(item.path, cwd), oldText ?? '', item.newText, oldText === undefined ? 'added' : 'modified'));
  }
  return files;
}

/** What OpenCode's own tool would ask permission for to do the same work; undefined when nothing maps. */
function permissionRequest(tool: ToolCallUpdate, translated: NormalizedTool, cwd?: string): ToolPermission | undefined {
  if (tool.kind === 'execute') {
    // A title is display text, never a command to check rules against.
    const command = translated.input.command;
    const workdir = translated.input.workdir;
    const raw = isRecord(tool.rawInput) ? tool.rawInput : undefined;
    if (translated.name !== 'shell' || typeof command !== 'string' || !command.trim() || command !== firstString(raw, 'CommandLine', 'command', 'cmd')) return;
    return { action: 'shell', command, cwd: typeof workdir === 'string' ? workdir : undefined };
  }
  if (tool.kind === 'fetch') {
    const url = translated.input.url;
    return typeof url === 'string' && translated.name === 'webfetch' ? { action: 'webfetch', url } : undefined;
  }
  if (tool.kind !== 'read' && tool.kind !== 'edit') return;
  if (tool.kind === 'read' ? translated.name !== 'read' : !['write', 'edit'].includes(translated.name)) return;
  const paths = tool.locations?.length
    ? tool.locations.map((location) => location.path)
    : typeof translated.input.path === 'string'
      ? [translated.input.path]
      : [];
  if (!paths.length) return;
  const targets = new Set(paths.map((file) => path.resolve(cwd ?? '.', file)));
  const targetPath = translated.input.path;
  if (typeof targetPath !== 'string' || !targets.has(path.resolve(cwd ?? '.', targetPath))) return;
  if (tool.content?.some((item) => item.type === 'diff' && !targets.has(path.resolve(cwd ?? '.', item.path)))) return;
  if (tool.kind === 'read') return { action: 'read', paths };
  const files = extractDiffs(tool.content, cwd);
  const input = translated.input;
  return {
    action: 'edit',
    paths,
    files:
      files.length > 0 || typeof input.oldString !== 'string' || typeof input.newString !== 'string'
        ? files
        : [fileDiff(relativeFile(targetPath, cwd), input.oldString, input.newString, 'modified')],
  };
}

export function normalize(update: ToolCallUpdate, cwd?: string): NormalizedTool {
  const translated = translateTool(update);
  return { ...translated, permission: permissionRequest(update, translated, cwd) };
}

function extractRawText(raw: unknown) {
  if (typeof raw === 'string') return raw;
  if (!isRecord(raw)) return undefined;
  return firstString(raw, 'output', 'stdout', 'text', 'content', 'result', 'message', 'error');
}

/** The text OpenCode stores as the tool's result, in the words its own tool would use. */
export function format(name: string, update: ToolCallUpdate, input: Record<string, unknown>, cwd?: string): ToolResult {
  const failed = update.status === 'failed';
  // A refused or failed step reports why, never the change it would have made.
  if (failed && name !== 'shell') {
    return { text: extractRawText(update.rawOutput) ?? extractText(update.content) ?? 'Antigravity did not complete this step.', failed };
  }
  if (name === TODO_TOOL) {
    const todos = parseTodos(input.todos);
    if (todos) return { text: summarizeTodos(todos), failed };
  }
  const files = extractDiffs(update.content, cwd);
  if (files.length > 0) {
    const names = files.map((file) => file.file).join(', ');
    const text =
      name === 'write'
        ? files[0]!.status === 'added'
          ? `Created file successfully: ${names}`
          : `Wrote file successfully: ${names}`
        : `Edited ${names}`;
    return { text: [text, ...files.map((file) => file.patch)].join('\n\n'), failed };
  }
  if (name === 'shell') {
    const raw = isRecord(update.rawOutput) ? update.rawOutput : undefined;
    const exitCode = firstNumber(raw, 'exit_code', 'exitCode', 'code');
    const output = extractRawText(update.rawOutput) ?? extractText(update.content) ?? '';
    const exit = exitCode !== undefined && !/exited with code/i.test(output) ? `\n[exit code: ${exitCode}]` : '';
    return { text: `${output}${exit}`.trim() || '(no output)', failed: failed || (exitCode !== undefined && exitCode !== 0) };
  }
  if (name === 'edit' && typeof input.path === 'string' && typeof input.oldString === 'string' && typeof input.newString === 'string') {
    const file = relativeFile(input.path, cwd);
    return { text: `Edited ${file}\n\n${fileDiff(file, input.oldString, input.newString, 'modified').patch}`, failed };
  }
  const readable = extractText(update.content) ?? extractRawText(update.rawOutput);
  if (readable !== undefined) return { text: readable, failed };
  if ((name === 'edit' || name === 'write') && typeof input.path === 'string') {
    const file = relativeFile(input.path, cwd);
    return { text: name === 'write' ? `Wrote file successfully: ${file}` : `Edited ${file}`, failed };
  }
  return { text: JSON.stringify({ title: update.title, output: update.rawOutput }) ?? '', failed };
}
