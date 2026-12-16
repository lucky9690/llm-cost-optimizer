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
    const r = rows({ modelId: "gpt-6.2-sol", cachedPrefixShare: 0.7 });
    expect(r[0]!.result.recommendedModelId).toBe("ministral-3-14b");
    expect(zeroLeverHint("caching", r, CATALOG)).toMatch(/no cached-input price/);
  });
  it("has nothing to say about the committed discount", () => {
    expect(zeroLeverHint("committed", rows(), CATALOG)).toBeNull();
  });
});
