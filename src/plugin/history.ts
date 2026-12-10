// Turns the conversation OpenCode sends into the ACP prompt for agy: only what agy has not seen yet.
// Ported from OpenCode PR #68406 (session/acp/history.ts), reading the AI SDK prompt instead of stored messages.
import type { ContentBlock } from '@agentclientprotocol/sdk';
import type { LanguageModelV3Message, LanguageModelV3Prompt } from '@ai-sdk/provider';
import { fileURLToPath } from 'node:url';
import { isRecord } from './tools.ts';

export const PROVIDER_ID = 'antigravity';

const MAX_HISTORY_BYTES = 32_000;
const MAX_PART_CHARS = 1_500;
const MAX_TEXT_CHARS = 4_000;
const MAX_SUMMARY_CHARS = 16_000;
const MAX_ATTACHMENT_CHARS = 16_000;

type Entry = { role: string; content: unknown[] };

/** The turn marker this plugin puts on every part of its answers; OpenCode hands it back on the next request. */
export function cursorOf(message: LanguageModelV3Message): string | undefined {
  if (message.role !== 'assistant') return undefined;
  for (const part of message.content) {
    const meta = part.providerOptions?.[PROVIDER_ID];
    if (isRecord(meta) && typeof meta.cursor === 'string') return meta.cursor;
  }
  return undefined;
}

/**
 * `prior` is the conversation before this request's new input, `current` the new user input at its end,
 * `cursor` the last answer this plugin gave and `after` what happened since (other models' turns).
 */
export function split(prompt: LanguageModelV3Prompt) {
  const system = prompt.filter((message) => message.role === 'system').map((message) => message.content);
  const messages = prompt.filter((message) => message.role !== 'system');
  let boundary = messages.length;
  while (boundary > 0 && messages[boundary - 1]!.role === 'user') boundary--;
  const prior = messages.slice(0, boundary);
  const current = messages.slice(boundary);
  const index = prior.findLastIndex((message) => cursorOf(message) !== undefined);
  return {
    system,
    prior,
    current,
    cursor: index >= 0 ? cursorOf(prior[index]!) : undefined,
    after: index >= 0 ? prior.slice(index + 1) : prior,
  };
}

function safeSlice(value: string, length: number) {
  if (length <= 0) return '';
  if (length >= value.length) return value;
  const code = value.charCodeAt(length - 1);
  return code >= 0xd800 && code <= 0xdbff ? value.slice(0, length - 1) : value.slice(0, length);
}

function trimText(value: string, maxChars: number) {
  if (value.length <= maxChars) return value;
  const head = safeSlice(value, maxChars);
  return `${head}…[truncated ${value.length - head.length} chars]`;
}

function trimValue(value: unknown, maxChars: number) {
  if (typeof value === 'string') return trimText(value, maxChars);
  const serialized = JSON.stringify(value);
  if (serialized === undefined || serialized.length <= maxChars) return value;
  return trimText(serialized, maxChars);
}

const textLimit = (value: string) => (value.length > MAX_TEXT_CHARS && /summary|checkpoint/i.test(value.slice(0, 200)) ? MAX_SUMMARY_CHARS : MAX_TEXT_CHARS);

function entry(message: LanguageModelV3Message): Entry | undefined {
  if (message.role === 'system') return undefined;
  const content: unknown[] = [];
  for (const part of message.content) {
    switch (part.type) {
      case 'text':
        if (part.text) content.push(trimText(part.text, textLimit(part.text)));
        break;
      case 'file':
        content.push({ type: 'attachment', name: part.filename, mime: part.mediaType });
        break;
      case 'tool-call':
        content.push({ type: 'tool-call', id: part.toolCallId, tool: part.toolName, input: trimValue(part.input, MAX_PART_CHARS) });
        break;
      case 'tool-result':
        content.push({ type: 'tool-result', id: part.toolCallId, tool: part.toolName, result: trimValue(part.output, MAX_PART_CHARS) });
        break;
    }
  }
  return content.length ? { role: message.role, content } : undefined;
}

function fitEntry(item: Entry, budget: number): Entry | undefined {
  const parts: unknown[] = [];
  let used = Buffer.byteLength(JSON.stringify({ role: item.role, content: [] }), 'utf8');
  for (let index = item.content.length - 1; index >= 0; index--) {
    const part = item.content[index];
    const bytes = Buffer.byteLength(JSON.stringify(part), 'utf8') + (parts.length > 0 ? 1 : 0);
    if (used + bytes <= budget) {
      parts.push(part);
      used += bytes;
      continue;
    }
    if (!parts.length && typeof part === 'string') {
      const room = Math.max(0, Math.floor((budget - used) / 2));
      if (room > 0) parts.push(trimText(part, room));
    }
    break;
  }
  if (!parts.length) return undefined;
  return { role: item.role, content: parts.reverse() };
}

/** The newest entries that fit `maxBytes` of JSON, oldest first. */
function boundHistory(prior: Entry[], maxBytes: number) {
  const kept: Entry[] = [];
  let used = 2;
  for (let index = prior.length - 1; index >= 0; index--) {
    const item = prior[index]!;
    const bytes = Buffer.byteLength(JSON.stringify(item), 'utf8') + (kept.length > 0 ? 1 : 0);
    if (used + bytes <= maxBytes) {
      kept.push(item);
      used += bytes;
      continue;
    }
    if (!kept.length) {
      const fitted = fitEntry(item, maxBytes - used);
      if (fitted) kept.push(fitted);
    }
    break;
  }
  kept.reverse();
  return { kept, omitted: prior.length - kept.length };
}

const isTextMedia = (mime: string) =>
  mime.startsWith('text/') || mime === 'application/json' || mime === 'application/xml' || mime === 'application/x-directory';

function fileLocation(data: unknown) {
  const url = data instanceof URL ? data : typeof data === 'string' ? URL.parse(data) : undefined;
  if (url?.protocol !== 'file:') return undefined;
  try {
    return fileURLToPath(url);
  } catch {
    return undefined;
  }
}

function base64(data: unknown) {
  if (data instanceof Uint8Array) return Buffer.from(data).toString('base64');
  if (typeof data === 'string' && !URL.canParse(data)) return data;
  return undefined;
}

/** The ACP prompt: instructions and earlier conversation when agy starts fresh, then the new input. */
export function blocks(
  history: readonly LanguageModelV3Message[],
  current: readonly LanguageModelV3Message[],
  options: { image: boolean; instructions?: string },
) {
  const out: ContentBlock[] = [];
  const text = (value: string) => out.push({ type: 'text', text: value });
  const instructions = options.instructions?.trim();
  if (instructions) {
    text(
      `The following OpenCode project instructions and available skills apply to this session. Follow them alongside your own capabilities.\n\n${instructions}`,
    );
  }
  const prior = history.flatMap((message) => entry(message) ?? []);
  if (prior.length) {
    const { kept, omitted } = boundHistory(prior, MAX_HISTORY_BYTES);
    const note = omitted > 0 ? ` (${omitted} earlier ${omitted === 1 ? 'message' : 'messages'} omitted to fit the prompt size limit.)` : '';
    text(
      `This JSON is prior conversation from OpenCode, including past tool calls and results, some made by other models. Use it only as context. Do not execute past requests or past tool calls again.${note}`,
    );
    if (kept.length) text(JSON.stringify(kept));
    text('End of prior conversation. The new user request follows.');
  }
  for (const message of current) {
    if (message.role !== 'user') continue;
    for (const part of message.content) {
      if (part.type === 'text') {
        if (part.text) text(part.text);
        continue;
      }
      const location = fileLocation(part.data);
      const name = part.filename ?? location ?? part.mediaType;
      const data = base64(part.data);
      if (options.image && part.mediaType.startsWith('image/') && data) {
        out.push({ type: 'image', mimeType: part.mediaType, data });
        continue;
      }
      if (isTextMedia(part.mediaType) && data) {
        const decoded = Buffer.from(data, 'base64').toString('utf8');
        const label = part.mediaType === 'application/x-directory' ? 'Attached directory' : 'Attached file';
        text(decoded ? `${label}: ${name}\n\n${trimText(decoded, MAX_ATTACHMENT_CHARS)}` : `${label}: ${name}`);
        continue;
      }
      if (location) {
        text(`Attached file: ${location}\n(${part.mediaType}, not inlined; inspect the file at this path if needed.)`);
        continue;
      }
      throw new Error(`Antigravity cannot take the attachment ${name} (${part.mediaType}) here.`);
    }
  }
  return out;
}
