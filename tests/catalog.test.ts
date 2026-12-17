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

import { analyseLine } from "../src/lib/engine";
import type { WorkloadLine } from "../src/lib/types";

describe("real catalog regression", () => {
  it("a fully batchable nightly job on gpt-6-luna now shows batch savings", () => {
    const nightly: WorkloadLine = {
      modelId: "gpt-6-luna", requestsPerMonth: 6_000_000, inputTokens: 300, outputTokens: 20,
      task: "classification", quality: "good_enough", cachedPrefixShare: 0, batchableShare: 1,
    };
    const r = analyseLine(CATALOG, nightly);
    expect(r.savingsByLever.batch).toBeGreaterThan(0);
    const total = Object.values(r.savingsByLever).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(r.currentMonthly - r.optimisedMonthly, 6);
  });
});

import { readFileSync } from "node:fs";

describe("documentation stays in sync with the catalog", () => {
  it("MODEL_TIERS.md has a row with the tiers for every model", () => {
    const doc = readFileSync("MODEL_TIERS.md", "utf8");
    for (const m of CATALOG) {
      const t = m.tiers;
      const order = [t.chat, t.classification, t.summarisation, t.code, t.rag, t.agentic].join("/");
      expect(doc, m.id).toContain(`| ${m.id} | ${order} |`);
    }
  });
  it("PRICING_SOURCES.md mentions every provider", () => {
    const doc = readFileSync("PRICING_SOURCES.md", "utf8");
    for (const p of new Set(CATALOG.map((m) => m.provider))) {
      const name = p === "Together" ? "Together" : p;
      expect(doc, p).toContain(name);
    }
  });
});
