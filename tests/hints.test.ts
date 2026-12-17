import { describe, it, expect } from "vitest";
import { CATALOG } from "../src/lib/catalog";
import { analyseWorkload } from "../src/lib/engine";
import { zeroLeverHint } from "../src/lib/hints";
import { newLine } from "../src/lib/workload";

const rows = (o = {}) => analyseWorkload(CATALOG, [{ ...newLine(), ...o }]).lines;

describe("zero-lever explanations", () => {
  it("explains caching $0 when no prefix was entered", () => {
    expect(zeroLeverHint("caching", rows({ cachedPrefixShare: 0 }), CATALOG)).toMatch(/0% repeated prefix/);
  });
  it("explains batch $0 when nothing can wait", () => {
    expect(zeroLeverHint("batch", rows({ batchableShare: 0 }), CATALOG)).toMatch(/24 hours/);
  });
  it("explains caching $0 when the recommended model has no cache price", () => {
    const flat = { chat: 2, classification: 2, summarisation: 2, code: 2, rag: 2, agentic: 2 } as const;
    const cat = [
      { id: "big", provider: "x", inputPerM: 5, outputPerM: 20, cacheReadPerM: 0.5, batchMultiplier: 0.5, tiers: { ...flat, chat: 3 } },
      { id: "cheap", provider: "x", inputPerM: 0.2, outputPerM: 0.2, cacheReadPerM: null, batchMultiplier: null, tiers: flat },
    ] as const;
    const r = analyseWorkload([...cat] as never, [{ ...newLine(), modelId: "big", cachedPrefixShare: 0.7 }]).lines;
    expect(r[0]!.result.recommendedModelId).toBe("cheap");
    expect(zeroLeverHint("caching", r, [...cat] as never)).toMatch(/no cached-input price/);
  });
  it("has nothing to say about the committed discount", () => {
    expect(zeroLeverHint("committed", rows(), CATALOG)).toBeNull();
  });
});
