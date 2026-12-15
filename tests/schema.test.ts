import { describe, it, expect } from "vitest";
import { workloadLineSchema } from "../src/lib/schema";
import { newLine, parseStored } from "../src/lib/workload";

describe("workload validation", () => {
  it("accepts a valid line", () => {
    expect(workloadLineSchema.safeParse(newLine()).success).toBe(true);
  });
  it("rejects shares outside 0..1 and negative volumes", () => {
    expect(workloadLineSchema.safeParse({ ...newLine(), cachedPrefixShare: 1.5 }).success).toBe(false);
    expect(workloadLineSchema.safeParse({ ...newLine(), requestsPerMonth: -1 }).success).toBe(false);
  });
  it("rejects unknown models and task types", () => {
    expect(workloadLineSchema.safeParse({ ...newLine(), modelId: "gpt-99" }).success).toBe(false);
    expect(workloadLineSchema.safeParse({ ...newLine(), task: "poetry" }).success).toBe(false);
  });
  it("falls back to one default line on corrupt saved state", () => {
    expect(parseStored("{not json")).toEqual([newLine()]);
    expect(parseStored(JSON.stringify([{ modelId: "x" }]))).toEqual([newLine()]);
    expect(parseStored(null)).toEqual([newLine()]);
  });
  it("round-trips valid saved state", () => {
    const saved = [{ ...newLine(), requestsPerMonth: 42 }];
    expect(parseStored(JSON.stringify(saved))).toEqual(saved);
  });
});
