import { appendFileSync } from 'node:fs';

const file = process.env.OPENCHAMBER_ANTIGRAVITY_DEBUG;

/** Appends a line to the file named by OPENCHAMBER_ANTIGRAVITY_DEBUG; nothing when it is unset. */
export function debug(event: string, data?: unknown) {
  if (!file) return;
  try {
    const detail = data instanceof Error ? { error: data.message, stack: data.stack } : data;
    appendFileSync(file, `${new Date().toISOString()} ${event} ${JSON.stringify(detail) ?? ''}\n`);
  } catch {
    // debugging must never break a turn
  }
}
