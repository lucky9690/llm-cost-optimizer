import { describe, it, expect } from "vitest";
import { CATALOG } from "../src/lib/catalog";

describe("price catalog", () => {
  it("has unique model ids", () => {
    const ids = CATALOG.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("covers at least six providers", () => {
    expect(new Set(CATALOG.map((m) => m.provider)).size).toBeGreaterThanOrEqual(6);
  });

  it("has sane prices (positive, output >= input, cache read cheaper than input)", () => {
    for (const m of CATALOG) {
      expect(m.inputPerM, m.id).toBeGreaterThan(0);
      expect(m.outputPerM, m.id).toBeGreaterThanOrEqual(m.inputPerM);
      if (m.cacheReadPerM !== null) expect(m.cacheReadPerM, m.id).toBeLessThan(m.inputPerM);
      if (m.batchMultiplier !== null) {
        expect(m.batchMultiplier, m.id).toBeGreaterThan(0);
        expect(m.batchMultiplier, m.id).toBeLessThan(1);
      }
    }
  });
});