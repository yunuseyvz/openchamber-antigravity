import http from 'node:http';
import { execFile } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  QUOTA_PROVIDER_PATH,
  readQuotaProviderRequest,
  type QuotaProviderResult,
  type QuotaProviderUsageData,
  type QuotaProviderWindow,
} from '@openchamber/sdk';

const port = Number(process.env.OPENCHAMBER_SERVICE_PORT ?? 4601);
const token = process.env.OPENCHAMBER_SERVICE_TOKEN ?? '';
const MAX_BODY = 64 * 1024;
const AGY_TIMEOUT_MS = 15_000;
// The Usage page, header and Work Status can ask in quick succession; agy asks Google each time.
const CACHE_MS = 60_000;

// Window lengths by agy's window name.
const WINDOW_SECONDS: Record<string, number> = {
  '5h': 18_000,
  daily: 86_400,
  weekly: 604_800,
};

type Bucket = {
  id?: string;
  name?: string;
  window?: string;
  remaining_fraction?: number;
  reset_time?: string;
};

type Group = {
  name?: string;
  description?: string;
  buckets?: Bucket[];
};

type AgyUsage = {
  status?: string;
  response?: string;
  command?: { name?: string; data?: { groups?: Group[] } };
};

const json = (res: http.ServerResponse, status: number, body: unknown): void => {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(text),
    'Cache-Control': 'no-store',
  });
  res.end(text);
};

const readBody = (req: http.IncomingMessage): Promise<string> =>
  new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error('Request body is too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });

const isExecutable = (file: string): boolean => {
  try {
    accessSync(file, constants.X_OK);
    return true;
  } catch {
    return false;
  }
};

// The service gets OpenChamber's PATH, which often lacks ~/.local/bin, where the agy installer puts the CLI.
const findAgy = (): string | undefined => {
  const dirs = (process.env.PATH ?? '').split(path.delimiter).filter(Boolean);
  dirs.push(path.join(os.homedir(), '.local', 'bin'));
  for (const dir of dirs) {
    const file = path.join(dir, 'agy');
    if (isExecutable(file)) return file;
  }
  return undefined;
};

const runAgyUsage = (agy: string): Promise<{ code: number; stdout: string; stderr: string }> =>
  new Promise((resolve) => {
    execFile(
      agy,
      ['usage', '--json'],
      { timeout: AGY_TIMEOUT_MS, maxBuffer: 1024 * 1024, env: { ...process.env, NO_COLOR: '1' } },
      (error, stdout, stderr) => {
        const code = error ? (typeof error.code === 'number' ? error.code : 1) : 0;
        resolve({ code, stdout: String(stdout), stderr: String(stderr) });
      },
    );
  });

// agy prints one JSON object; take the last line that parses, in case anything precedes it.
const parseAgyOutput = (stdout: string): AgyUsage | undefined => {
  const lines = stdout.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.startsWith('{'));
  for (const line of lines.reverse()) {
    try {
      return JSON.parse(line) as AgyUsage;
    } catch {
      // try the next one
    }
  }
  return undefined;
};

const toWindow = (bucket: Bucket): QuotaProviderWindow | undefined => {
  const remaining = bucket.remaining_fraction;
  if (typeof remaining !== 'number' || !Number.isFinite(remaining)) return undefined;
  const reset = bucket.reset_time ? Date.parse(bucket.reset_time) : Number.NaN;
  return {
    usedPercent: Math.min(100, Math.max(0, (1 - remaining) * 100)),
    windowSeconds: WINDOW_SECONDS[bucket.window ?? ''] ?? null,
    resetAt: Number.isFinite(reset) ? reset : null,
  };
};

const WINDOW_LABELS: Record<string, string> = { '5h': '5-Hour', weekly: 'Weekly', daily: 'Daily' };

const windowLabel = (bucket: Bucket): string =>
  WINDOW_LABELS[bucket.window ?? ''] ?? (bucket.window || bucket.name || bucket.id || 'Limit');

// "Gemini Models" → "Gemini", "Claude and GPT models" → "Claude and GPT".
const groupLabel = (group: Group): string => (group.name ?? '').replace(/\s+models?$/i, '').trim();

const failure = (error: string): QuotaProviderUsageData => ({ ok: false, configured: true, error, usage: null });

const toUsageData = (groups: Group[]): QuotaProviderUsageData => {
  // Each model group has limits of its own. Merging them would show one group's limit as if it were the account's,
  // so every group gets its own rows, named after it ("Gemini · Weekly"), in agy's order.
  const labelled = groups.filter((group) => group.buckets?.length);
  const windows: Record<string, QuotaProviderWindow> = {};
  for (const group of labelled) {
    for (const bucket of group.buckets ?? []) {
      const window = toWindow(bucket);
      if (!window) continue;
      // With one group, OpenChamber labels its own window names (5h, weekly).
      const name =
        labelled.length > 1 && groupLabel(group)
          ? `${groupLabel(group)} · ${windowLabel(bucket)}`
          : bucket.window || bucket.id || bucket.name || 'limit';
      windows[name] = window;
    }
  }
  if (!Object.keys(windows).length) return failure('agy reported no quota buckets.');
  return { ok: true, configured: true, usage: { windows } };
};

const readUsage = async (): Promise<QuotaProviderUsageData> => {
  const agy = findAgy();
  if (!agy) {
    return failure('The Antigravity CLI (agy) was not found. Install it from https://antigravity.google/download and sign in once by running agy in a terminal.');
  }
  const { code, stdout, stderr } = await runAgyUsage(agy);
  const parsed = parseAgyOutput(stdout);
  if (code !== 0 || !parsed || parsed.status !== 'SUCCESS') {
    const detail = (parsed?.response || stderr || stdout).trim();
    if (/sign in|log ?in|unauthenticated/i.test(detail)) {
      return failure('agy is not signed in. Run agy in a terminal once and sign in with your Google account.');
    }
    return failure(`agy usage failed${detail ? `: ${detail.slice(0, 500)}` : ` (exit ${code})`}`);
  }
  return toUsageData(parsed.command?.data?.groups ?? []);
};

let cached: { at: number; data: QuotaProviderUsageData } | undefined;
let pending: Promise<QuotaProviderUsageData> | undefined;

const usage = async (): Promise<QuotaProviderUsageData> => {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.data;
  pending ??= readUsage().finally(() => {
    pending = undefined;
  });
  const data = await pending;
  // Keep failures out of the cache, so signing in shows up on the next refresh.
  if (data.ok) cached = { at: Date.now(), data };
  return data;
};

const server = http.createServer(async (req, res) => {
  if (!token || req.headers.authorization !== `Bearer ${token}`) {
    json(res, 401, { ok: false, code: 'unauthorized' });
    return;
  }
  const url = new URL(req.url ?? '/', 'http://127.0.0.1');
  try {
    if (req.method === 'GET' && url.pathname === '/health') {
      json(res, 200, { ok: true });
      return;
    }

    if (req.method === 'POST' && url.pathname === QUOTA_PROVIDER_PATH) {
      const request = readQuotaProviderRequest(await readBody(req));
      if (!request) {
        json(res, 400, { ok: false, error: { message: 'Malformed quota request.' } } satisfies QuotaProviderResult);
        return;
      }
      json(res, 200, { ok: true, data: await usage() } satisfies QuotaProviderResult);
      return;
    }

    json(res, 404, { ok: false, code: 'not-found' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The request failed.';
    json(res, 200, { ok: false, error: { message } } satisfies QuotaProviderResult);
  }
});

server.listen(port, '127.0.0.1');
