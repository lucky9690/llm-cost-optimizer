import type { Lever, LineResult, ModelInfo, Quality, WorkloadLine } from "./types";

/** Assumptions (documented in ARCHITECTURE.md). */
export const COMMITTED_DISCOUNT = 0.2; // flat 20% off list, per the brief
export const ROUTED_SHARE = 0.5; // half of requests assumed "easy"; see ARCHITECTURE.md

const MIN_TIER: Record<Quality, 1 | 2 | 3> = { frontier: 3, good_enough: 2, cheapest: 1 };

interface Levers { caching: boolean; batch: boolean }

/**
 * Monthly cost of a line on a model. Batch traffic is priced at the batch
 * multiplier on UNCACHED list price (conservative: we do not assume caching
 * stacks with batch). Caching applies to the real-time share only.
 */
export function monthlyCost(m: ModelInfo, l: WorkloadLine, on: Levers): number {
  const inM = (l.requestsPerMonth * l.inputTokens) / 1e6;
  const outM = (l.requestsPerMonth * l.outputTokens) / 1e6;
  const batchShare = on.batch && m.batchMultiplier !== null ? l.batchableShare : 0;
  const rtShare = 1 - batchShare;
  const cachedIn = on.caching && m.cacheReadPerM !== null ? inM * rtShare * l.cachedPrefixShare : 0;
  const rtIn = inM * rtShare - cachedIn;
  const realtime = rtIn * m.inputPerM + cachedIn * (m.cacheReadPerM ?? 0) + outM * rtShare * m.outputPerM;
  const batched = (inM * m.inputPerM + outM * m.outputPerM) * batchShare * (m.batchMultiplier ?? 1);
  return realtime + batched;
}

/** Cheapest model (no levers) whose tier for this task meets the requirement. */
export function cheapestQualifying(catalog: ModelInfo[], l: WorkloadLine, current: ModelInfo): ModelInfo {
  const min = MIN_TIER[l.quality];
  const base = monthlyCost(current, l, { caching: false, batch: false });
  let best = current;
  let bestCost = base;
  for (const m of catalog) {
    if (m.tiers[l.task] < min) continue;
    const c = monthlyCost(m, l, { caching: false, batch: false });
    if (c < bestCost) { best = m; bestCost = c; }
  }
  return best;
}

/**
 * Lever order (each lever is measured on what the previous one left):
 * 1 downgrade -> 2 caching -> 3 batch -> 4 routing -> 5 committed.
 * Downgrade first so caching/batch savings are only counted on the model we
 * actually recommend. Committed discount last: it multiplies the remainder,
 * so it can never be counted on savings already taken.
 */
export function analyseLine(catalog: ModelInfo[], l: WorkloadLine): LineResult {
  const current = catalog.find((m) => m.id === l.modelId);
  if (!current) throw new Error(`Unknown model: ${l.modelId}`);
  const none = { caching: false, batch: false };

  const currentMonthly = monthlyCost(current, l, none);
  const target = cheapestQualifying(catalog, l, current);
  const afterDowngrade = monthlyCost(target, l, none);
  const afterCaching = monthlyCost(target, l, { caching: true, batch: false });
  const afterBatch = monthlyCost(target, l, { caching: true, batch: true });

  // Routing only when we are still on a model above the smallest tier for this task.
  const small = catalog.reduce((a, b) => (monthlyCost(b, l, none) < monthlyCost(a, l, none) ? b : a));
  let routedTo: string | null = null;
  let afterRouting = afterBatch;
  if (small.id !== target.id && small.tiers[l.task] >= 1) {
    const smallCost = monthlyCost(small, l, { caching: true, batch: true });
    const blended = afterBatch * (1 - ROUTED_SHARE) + smallCost * ROUTED_SHARE;
    if (blended < afterBatch) { afterRouting = blended; routedTo = small.id; }
  }
  const optimised = afterRouting * (1 - COMMITTED_DISCOUNT);

  return {
    currentMonthly,
    optimisedMonthly: optimised,
    recommendedModelId: target.id,
    routedToModelId: routedTo,
    savingsByLever: {
      downgrade: currentMonthly - afterDowngrade,
      caching: afterDowngrade - afterCaching,
      batch: afterCaching - afterBatch,
      routing: afterBatch - afterRouting,
      committed: afterRouting - optimised,
    },
  };
}

const MIN_TIER_FOR = MIN_TIER;

/**
 * Top options for a line: models that meet the quality bar, ranked by monthly cost
 * with caching and batch applied (so providers are compared on equal footing).
 */
export function rankOptions(catalog: ModelInfo[], l: WorkloadLine, limit = 3): { model: ModelInfo; monthly: number }[] {
  const min = MIN_TIER_FOR[l.quality];
  return catalog
    .filter((m) => m.tiers[l.task] >= min)
    .map((model) => ({ model, monthly: monthlyCost(model, l, { caching: true, batch: true }) }))
    .sort((a, b) => a.monthly - b.monthly)
    .slice(0, limit);
}

export interface WorkloadAnalysis {
  lines: { line: WorkloadLine; result: LineResult }[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  byLever: Record<Lever, number>;
}

export function analyseWorkload(catalog: ModelInfo[], lines: WorkloadLine[]): WorkloadAnalysis {
  const analysed = lines.map((line) => ({ line, result: analyseLine(catalog, line) }));
  const byLever: Record<Lever, number> = { downgrade: 0, caching: 0, batch: 0, routing: 0, committed: 0 };
  let current = 0;
  let optimised = 0;
  for (const { result } of analysed) {
    current += result.currentMonthly;
    optimised += result.optimisedMonthly;
    for (const k of Object.keys(byLever) as Lever[]) byLever[k] += result.savingsByLever[k];
  }
  return { lines: analysed, currentMonthly: current, optimisedMonthly: optimised, monthlySavings: current - optimised, annualSavings: (current - optimised) * 12, byLever };
}
