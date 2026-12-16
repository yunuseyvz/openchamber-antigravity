// The models agy offers this account, grouped into OpenCode models with effort variants.
// Ported from OpenCode PR #68406 (the Antigravity adapter's models.ts and discovery).
import { connect, type Choice } from './agent.ts';

export type CatalogModel = {
  /** OpenCode's model ID, such as gemini-4-hydrogen. */
  id: string;
  /** The agy model a request without a variant runs on. */
  modelID: string;
  name: string;
  variants: { id: string; settings: { acpModelID: string } }[];
};

export type Catalog = { models: CatalogModel[]; image: boolean; limits: Record<string, number>; checked: number };

const efforts = ['low', 'medium', 'high', 'xhigh'] as const;
type Effort = (typeof efforts)[number];
const label = (effort: Effort) => (effort === 'xhigh' ? 'XHigh' : effort[0]!.toUpperCase() + effort.slice(1));
const wireID = (model: string, effort: string) => `${model}-${effort}`;

function parseEffortChoice(choice: Choice) {
  for (const effort of efforts) {
    const idSuffix = `-${effort}`;
    const nameSuffix = ` (${label(effort)})`;
    if (!choice.id.endsWith(idSuffix) || !choice.name.endsWith(nameSuffix)) continue;
    const baseID = choice.id.slice(0, -idSuffix.length);
    const baseName = choice.name.slice(0, -nameSuffix.length);
    if (baseID && baseName) return { baseID, baseName, effort };
  }
  return undefined;
}

/** agy lists each model once per effort ("Gemini 4 Hydrogen (High)"); OpenCode shows one model with variants. */
export function group(choices: readonly Choice[]): CatalogModel[] {
  const models = new Map<string, CatalogModel>(choices.map((choice) => [choice.id, { ...choice, modelID: choice.id, variants: [] }]));
  const grouped = new Map<string, { name: string; efforts: Set<Effort> }>();
  for (const choice of choices) {
    const parsed = parseEffortChoice(choice);
    if (!parsed || models.has(parsed.baseID)) continue;
    const entry = grouped.get(parsed.baseID);
    if (entry && entry.name !== parsed.baseName) continue;
    const next = entry ?? { name: parsed.baseName, efforts: new Set<Effort>() };
    next.efforts.add(parsed.effort);
    grouped.set(parsed.baseID, next);
  }
  for (const [baseID, entry] of grouped) {
    const variants = efforts.filter((effort) => entry.efforts.has(effort));
    if (variants.length < 2) continue;
    for (const effort of variants) models.delete(wireID(baseID, effort));
    models.set(baseID, {
      id: baseID,
      modelID: wireID(baseID, variants.includes('high') ? 'high' : variants[0]!),
      name: entry.name,
      variants: variants.map((effort) => ({ id: effort, settings: { acpModelID: wireID(baseID, effort) } })),
    });
  }
  return [...models.values()];
}

/** The OpenCode model an agy model belongs to, for recording its context window. */
export function catalogID(models: readonly CatalogModel[], acpModelID: string) {
  return models.find((model) => model.modelID === acpModelID || model.variants.some((variant) => variant.settings.acpModelID === acpModelID))?.id;
}

/**
 * Asks agy for its models with a short-lived session, and each model's context window: agy reports the window with a
 * usage update when the session starts and again whenever a model with a different window is selected.
 */
export async function discover(cwd: string, signal: AbortSignal): Promise<Omit<Catalog, 'checked'>> {
  let size: number | undefined;
  const agent = await connect(
    cwd,
    {
      permission: async () => ({ outcome: { outcome: 'cancelled' } }),
      update: ({ update }) => {
        if (update.sessionUpdate === 'usage_update' && Number.isFinite(update.size) && update.size > 0) size = Math.floor(update.size);
      },
    },
    AbortSignal.any([signal, AbortSignal.timeout(20_000)]),
  );
  try {
    if (!agent.models.length) throw new Error('agy offered no models. Run agy in a terminal once to sign in.');
    const models = group(agent.models);
    // The usage update that carries the window size trails the session's creation.
    await new Promise((resolve) => setTimeout(resolve, 300));
    const limits: Record<string, number> = {};
    const current = agent.current();
    const owner = current ? catalogID(models, current) : undefined;
    if (owner && size) limits[owner] = size;
    for (const model of models) {
      if (limits[model.id] || signal.aborted) continue;
      try {
        await agent.select(model.modelID);
      } catch {
        continue;
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
      if (size) limits[model.id] = size;
    }
    return { models, image: agent.image, limits };
  } finally {
    await agent.close();
  }
}
