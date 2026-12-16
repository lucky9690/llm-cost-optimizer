import { describe, it, expect } from "vitest";
import { analyseLine, monthlyCost, COMMITTED_DISCOUNT } from "../src/lib/engine";
import type { ModelInfo, WorkloadLine, TaskType } from "../src/lib/types";

// FICTIONAL prices: tests check the maths, not real pricing.
const t = (n: 1 | 2 | 3): Record<TaskType, 1 | 2 | 3> =>
  ({ chat: n, classification: n, summarisation: n, code: n, rag: n, agentic: n });
const big: ModelInfo = { id: "big", provider: "x", inputPerM: 10, outputPerM: 30, cacheReadPerM: 1, batchMultiplier: 0.5, tiers: t(3) };
const mid: ModelInfo = { id: "mid", provider: "x", inputPerM: 2, outputPerM: 6, cacheReadPerM: 0.2, batchMultiplier: 0.5, tiers: t(2) };
const small: ModelInfo = { id: "small", provider: "x", inputPerM: 0.2, outputPerM: 0.6, cacheReadPerM: null, batchMultiplier: null, tiers: t(1) };
const catalog = [big, mid, small];

const line = (o: Partial<WorkloadLine> = {}): WorkloadLine => ({
  modelId: "big", requestsPerMonth: 1_000_000, inputTokens: 1000, outputTokens: 200,
  task: "chat", quality: "good_enough", cachedPrefixShare: 0.5, batchableShare: 0.4, ...o,
});

describe("cost engine", () => {
  it("computes current cost from per-token prices", () => {
    // 1M req * 1000 in = 1000M in * $10 + 200M out * $30
    expect(monthlyCost(big, line(), { caching: false, batch: false })).toBeCloseTo(10_000 + 6_000);
  });

  it("levers sum exactly to total savings (no double counting)", () => {
    const r = analyseLine(catalog, line());
    const sum = Object.values(r.savingsByLever).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(r.currentMonthly - r.optimisedMonthly, 6);
  });

  it("measures caching savings on the recommended model, not the replaced one", () => {
    const l = line();
    const r = analyseLine(catalog, l);
    expect(r.recommendedModelId).toBe("mid"); // tier 2 satisfies good_enough
    const onMid = monthlyCost(mid, l, { caching: false, batch: false }) - monthlyCost(mid, l, { caching: true, batch: false });
    const onBig = monthlyCost(big, l, { caching: false, batch: false }) - monthlyCost(big, l, { caching: true, batch: false });
    expect(r.savingsByLever.caching).toBeCloseTo(onMid, 6);
    expect(r.savingsByLever.caching).not.toBeCloseTo(onBig, 0);
  });

  it("'must stay frontier' keeps the current model", () => {
    const r = analyseLine(catalog, line({ quality: "frontier" }));
    expect(r.recommendedModelId).toBe("big");
    expect(r.savingsByLever.downgrade).toBe(0);
  });

  it("applies committed discount last, on the remainder only", () => {
    const r = analyseLine(catalog, line({ quality: "frontier" }));
    const beforeCommit = r.optimisedMonthly / (1 - COMMITTED_DISCOUNT);
    expect(r.savingsByLever.committed).toBeCloseTo(beforeCommit * COMMITTED_DISCOUNT, 6);
  });

  it("never reports negative savings for an already-cheap setup", () => {
    const r = analyseLine(catalog, line({ modelId: "small", quality: "cheapest" }));
    for (const v of Object.values(r.savingsByLever)) expect(v).toBeGreaterThanOrEqual(0);
  });
});

import { analyseWorkload, rankOptions } from "../src/lib/engine";

describe("workload totals and ranking", () => {
  it("totals equal the sum of lines and lever totals reconcile", () => {
    const a = analyseWorkload(catalog, [line(), line({ requestsPerMonth: 500_000, quality: "frontier" })]);
    const sumLines = a.lines.reduce((s, x) => s + x.result.currentMonthly, 0);
    expect(a.currentMonthly).toBeCloseTo(sumLines, 6);
    const leverSum = Object.values(a.byLever).reduce((x, y) => x + y, 0);
    expect(leverSum).toBeCloseTo(a.monthlySavings, 6);
    expect(a.annualSavings).toBeCloseTo(a.monthlySavings * 12, 6);
  });

  it("ranks only models meeting the quality bar, cheapest first", () => {
    const opts = rankOptions(catalog, line({ quality: "good_enough" }));
    expect(opts.map((o) => o.model.id)).toEqual(["mid", "big"]);
    expect(opts[0]!.monthly).toBeLessThanOrEqual(opts[1]!.monthly);
  });
});
