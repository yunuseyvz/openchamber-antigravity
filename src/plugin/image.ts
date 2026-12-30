// `antigravity_image`: any chat model can ask agy for an image. A call is one whole agy turn in a session of its own, in
// an empty folder; agy generates the image with its own tool, and the file it names is copied to where the chat wants it.
import { copyFile, mkdir, mkdtemp, open, realpath, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { connect, type Handlers } from './agent.ts';
import { debug } from './debug.ts';
import { asker, type PermissionApi } from './permission.ts';
import { isRecord } from './tools.ts';

export const IMAGE_TOOL = 'antigravity_image';
const SETUP_MS = 60_000;
// One image takes about half a minute; agy may try up to three times.
const TURN_MS = 5 * 60_000;
// agy's generate_image refuses more.
const MAX_REFERENCES = 3;
const MAX_REFERENCE_BYTES = 20 * 1024 * 1024;
const TEMP = path.join(os.tmpdir(), 'opencode');

const description = [
  "Generates or edits an image with the user's Google Antigravity plan (Nano Banana), through their agy CLI.",
  'Only call this when the user asks for an image. When another image tool is available too, use this one if the user names Antigravity, agy or Nano Banana.',
  'Each call makes one image of about 1K pixels, takes about half a minute and counts against a small image quota, so do not repeat a call unless the user asks.',
  'It returns the path of the saved file. To show the image, put it in your reply as a Markdown image with that absolute path.',
].join('\n');

const inputSchema = {
  type: 'object',
  properties: {
    prompt: { type: 'string', minLength: 1, description: 'What to draw, or what to change in the images. Name subject, style, composition and any text.' },
    images: {
      type: 'array',
      items: { type: 'string', minLength: 1 },
      maxItems: MAX_REFERENCES,
      description: 'PNG, JPEG, WebP or GIF files to edit or to use as references, in order; absolute or relative to the session directory.',
    },
    aspect: { type: 'string', pattern: '^\\d+:\\d+$', description: 'Aspect ratio as width:height, such as 16:9.' },
    path: {
      type: 'string',
      minLength: 1,
      description: "Where to save, absolute or relative to the session directory. The extension follows the image's format and an existing file is overwritten. Default: a temporary folder.",
    },
  },
  required: ['prompt'],
  additionalProperties: false,
};

type Input = { prompt: string; images: string[]; aspect?: string; path?: string };

function parse(value: unknown): Input {
  const input = isRecord(value) ? value : {};
  const prompt = typeof input.prompt === 'string' ? input.prompt.trim() : '';
  if (!prompt) throw new Error('prompt is required.');
  const images = input.images ?? [];
  if (!Array.isArray(images) || !images.every((item): item is string => typeof item === 'string' && item.length > 0)) {
    throw new Error('images is a list of file paths.');
  }
  if (images.length > MAX_REFERENCES) throw new Error(`Antigravity takes at most ${MAX_REFERENCES} images.`);
  if (input.aspect !== undefined && !(typeof input.aspect === 'string' && /^\d+:\d+$/.test(input.aspect))) {
    throw new Error('aspect is width:height, such as 16:9.');
  }
  if (input.path !== undefined && !(typeof input.path === 'string' && input.path)) throw new Error('path is a file path.');
  return { prompt, images, aspect: input.aspect as string | undefined, path: input.path as string | undefined };
}

/** The file extension of an image, read from its first bytes. */
async function format(file: string) {
  const handle = await open(file, 'r');
  try {
    const head = Buffer.alloc(12);
    await handle.read(head, 0, 12, 0);
    if (head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return '.png';
    if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return '.jpg';
    if (head.toString('latin1', 0, 4) === 'RIFF' && head.toString('latin1', 8, 12) === 'WEBP') return '.webp';
    if (/^GIF8[79]a/.test(head.toString('latin1', 0, 6))) return '.gif';
    return undefined;
  } finally {
    await handle.close();
  }
}

function instruction(input: Input, references: string[]) {
  return [
    `Generate exactly one image${references.length ? ' from the image files listed below' : ''}, in a single attempt: do not retry or make variants, even if the result is not perfect.`,
    'Write no code, and do not draw the image any other way when image generation fails: say why it failed instead.',
    input.aspect ? `Aspect ratio: ${input.aspect}` : '',
    references.length ? `Image files, in order:\n${references.join('\n')}` : '',
    `What the image should show:\n${input.prompt}`,
    'When it is done, reply with only the absolute path of the image file.',
  ]
    .filter(Boolean)
    .join('\n\n');
}

/** The image agy names in its answer. agy saves generated images in the session's own artifact folder, and only files there count. */
async function generated(answer: string, sessionId: string) {
  const folder = path.join(os.homedir(), '.gemini', 'antigravity-cli', 'brain', sessionId);
  const start = answer.lastIndexOf(folder + path.sep);
  const named = start < 0 ? undefined : /^.*?\.(?:png|jpe?g|webp|gif)/i.exec(answer.slice(start))?.[0];
  if (!named) return undefined;
  const [root, file] = await Promise.all([realpath(folder), realpath(named)]).catch(() => []);
  return root && file?.startsWith(root + path.sep) ? file : undefined;
}

/** Runs the agy turn and hands the finished image to `save` before the session closes. */
async function run<T>(input: Input, sources: string[], signal: AbortSignal, save: (file: string, extension: string) => Promise<T>) {
  await mkdir(TEMP, { recursive: true });
  // An empty folder: agy sees the reference images and nothing of the project.
  const cwd = await mkdtemp(path.join(TEMP, 'antigravity-image-'));
  try {
    const references: string[] = [];
    for (const [index, source] of sources.entries()) {
      const info = await stat(source).catch(() => undefined);
      if (!info?.isFile()) throw new Error(`Image not found: ${source}`);
      if (info.size > MAX_REFERENCE_BYTES) throw new Error(`${source} is larger than 20 MiB.`);
      const extension = await format(source);
      if (!extension) throw new Error(`${source} is not a PNG, JPEG, WebP or GIF image.`);
      const copy = path.join(cwd, `image-${index + 1}${extension}`);
      await copyFile(source, copy);
      references.push(copy);
    }
    let answer = '';
    // Generating an image needs no approval; whatever else agy asks for here is refused.
    const handlers: Handlers = { update: () => {}, permission: async () => ({ outcome: { outcome: 'cancelled' } }) };
    const agent = await connect(cwd, handlers, AbortSignal.any([signal, AbortSignal.timeout(SETUP_MS)]));
    const deadline = AbortSignal.timeout(TURN_MS);
    const ended = AbortSignal.any([signal, deadline]);
    // Closing the process ends the turn below.
    const stop = () => void agent.close();
    ended.addEventListener('abort', stop, { once: true });
    try {
      ended.throwIfAborted();
      handlers.update = ({ sessionId, update }) => {
        if (sessionId === agent.sessionId && update.sessionUpdate === 'agent_message_chunk' && update.content.type === 'text') answer += update.content.text;
      };
      const response = await agent.prompt([{ type: 'text', text: instruction(input, references) }]);
      const file = await generated(answer, agent.sessionId);
      const extension = file && (await format(file));
      debug('image.turn', { sessionId: agent.sessionId, stopReason: response.stopReason, file, answer });
      if (!file || !extension) throw new Error(`Antigravity made no image: ${answer.trim().slice(0, 1_000) || response.stopReason}`);
      return await save(file, extension);
    } catch (error) {
      if (signal.aborted) throw new Error('The image was stopped.');
      if (deadline.aborted) throw new Error(`Antigravity did not finish the image within ${TURN_MS / 60_000} minutes.`);
      throw error;
    } finally {
      ended.removeEventListener('abort', stop);
      await agent.close();
    }
  } finally {
    await rm(cwd, { recursive: true, force: true }).catch(() => {});
  }
}

type CallContext = { sessionID: string; agent?: string; id: string; signal: AbortSignal };

export function imageTool(runtime: { directory: string; permission: PermissionApi; sessionDirectory: (sessionID: string) => Promise<string | undefined> }) {
  return {
    name: IMAGE_TOOL,
    description,
    input: inputSchema,
    options: { codemode: { pinned: true } },
    async execute(value: unknown, context: CallContext) {
      const input = parse(value);
      const { sessionID, agent, signal } = context;
      const cwd = (await runtime.sessionDirectory(sessionID).catch(() => undefined)) ?? runtime.directory;
      const sources = input.images.map((file) => path.resolve(cwd, file));
      const target = input.path ? path.resolve(cwd, input.path) : undefined;

      // The rules OpenCode's own tools follow: this tool, then each file it reads and the one it writes.
      await runtime.permission.assert({ sessionID, ...(agent ? { agent } : {}), action: IMAGE_TOOL, resources: ['*'], save: ['*'], metadata: { ...input } });
      const ask = asker(runtime.permission, { sessionID, agent, cwd });
      const record = { toolCallId: context.id, title: 'Antigravity image', rawInput: value };
      const allowWrite = async (file: string) => {
        if (!(await ask({ action: 'edit', paths: [file], files: [] }, record, signal))) throw new Error(`OpenCode did not allow writing ${file}.`);
      };
      if (sources.length && !(await ask({ action: 'read', paths: sources }, record, signal))) throw new Error('OpenCode did not allow reading the images.');
      if (target) await allowWrite(target);

      const saved = await run(input, sources, signal, async (file, extension) => {
        if (!target) {
          const folder = path.join(TEMP, 'generated-images');
          await mkdir(folder, { recursive: true });
          const copy = path.join(folder, `antigravity-${Date.now()}-${context.id.replace(/[^\w-]/g, '').slice(-12)}${extension}`);
          await copyFile(file, copy);
          return copy;
        }
        const requested = path.extname(target);
        const same = requested.toLowerCase() === extension || (extension === '.jpg' && requested.toLowerCase() === '.jpeg');
        const final = same ? target : target.slice(0, target.length - requested.length) + extension;
        // The format was not known before: a file under another name needs its own approval.
        if (final !== target) await allowWrite(final);
        await mkdir(path.dirname(final), { recursive: true });
        await copyFile(file, final);
        return final;
      });
      return { content: `Saved image: ${saved}`, metadata: { path: saved } };
    },
  };
}
