// Asks OpenCode, under the user's own rules, before agy does something it asked about: the same requests
// OpenCode's read, edit, shell and webfetch tools make, so saved "always" answers and deny rules apply.
import type { ToolCallUpdate } from '@agentclientprotocol/sdk';
import path from 'node:path';
import { debug } from './debug.ts';
import type { ToolPermission } from './tools.ts';

type AssertInput = {
  sessionID: string;
  agent?: string;
  action: string;
  resources: string[];
  save?: string[];
  metadata?: Record<string, unknown>;
};

export type PermissionApi = {
  assert: (input: AssertInput) => Promise<void>;
  list: (input: { sessionID: string }) => Promise<ReadonlyArray<{ id: string; metadata?: Record<string, unknown> }>>;
  reply: (input: { sessionID: string; requestID: string; decision: 'once' | 'always' | 'reject' }) => Promise<void>;
};

const inside = (root: string, file: string) => {
  const relative = path.relative(root, file);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
};

/** The rule pattern OpenCode saves for a web fetch: the site, or nothing for an unusual URL. */
function site(url: string) {
  const origin = /^https?:\/\/[^/\\?#@\s*]+(?=[/\\?#]|$)/i.exec(url)?.[0];
  if (origin) return [origin, `${origin}/*`];
  return /[*?]/.test(url) ? [] : [url];
}

/** Resolves when OpenCode allows the operation; rejects when a rule denies it or the user declines. */
export function asker(api: PermissionApi, input: { sessionID: string; agent?: string; cwd: string }) {
  return async (permission: ToolPermission, tool: ToolCallUpdate, signal: AbortSignal) => {
    const marker = `${input.sessionID}:${tool.toolCallId}`;
    const metadata = { antigravity: marker, title: tool.title ?? undefined, input: tool.rawInput };
    const assert = (request: Omit<AssertInput, 'sessionID' | 'agent'>) => {
      debug('permission.ask', { action: request.action, resources: request.resources });
      const pending = api.assert({ sessionID: input.sessionID, ...(input.agent ? { agent: input.agent } : {}), ...request });
      if (signal.aborted) return Promise.reject(signal.reason);
      // A stopped turn takes its open question away instead of leaving it waiting in the chat.
      return new Promise<void>((resolve, reject) => {
        const abort = () => {
          void api
            .list({ sessionID: input.sessionID })
            .then((requests) =>
              Promise.all(
                requests
                  .filter((request) => request.metadata?.antigravity === marker)
                  .map((request) => api.reply({ sessionID: input.sessionID, requestID: request.id, decision: 'reject' })),
              ),
            )
            .catch(() => {});
          reject(signal.reason);
        };
        signal.addEventListener('abort', abort, { once: true });
        pending.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
      });
    };
    // A path outside the session's folder needs OpenCode's external-directory approval first, as its own tools do.
    const external = async (targets: string[], kind: 'file' | 'directory') => {
      const outside = targets.filter((target) => !inside(input.cwd, target));
      if (!outside.length) return;
      const globs = [...new Set(outside.map((target) => path.join(kind === 'directory' ? target : path.dirname(target), '*')))];
      await assert({ action: 'external_directory', resources: globs, save: globs, metadata });
    };
    const resource = (target: string) => (inside(input.cwd, target) ? path.relative(input.cwd, target) || '.' : target);

    try {
      if (permission.action === 'webfetch') {
        await assert({ action: 'webfetch', resources: [permission.url], save: site(permission.url), metadata: { ...metadata, url: permission.url } });
        return true;
      }
      if (permission.action === 'shell') {
        const dir = path.resolve(input.cwd, permission.cwd ?? '.');
        await external([dir], 'directory');
        await assert({ action: 'shell', resources: [permission.command], save: [permission.command], metadata: { ...metadata, command: permission.command } });
        return true;
      }
      const targets = permission.paths.map((file) => path.resolve(input.cwd, file));
      await external(targets, 'file');
      await assert({
        action: permission.action,
        resources: targets.map(resource),
        save: ['*'],
        metadata: permission.action === 'edit' && permission.files.length ? { ...metadata, files: permission.files } : metadata,
      });
      return true;
    } catch (error) {
      debug('permission.refused', error);
      return false;
    }
  };
}
