import { describe, it, expect, beforeEach } from "vitest";
import { validateIntake, extractJson } from "../src/lib/intake";
import { rateLimit, withinDailyBudget, resetGuards } from "../src/lib/guards";

const good = {
  lines: [{
    modelId: "gpt-6.3-astra", requestsPerMonth: 40000, inputTokens: 2000, outputTokens: 300, task: "chat",
    quality: "good_enough", cachedPrefixShare: 0.6, batchableShare: 0, inferred: ["inputTokens", "quality"],
  }],
};

describe("intake output validation", () => {
  it("accepts well-formed JSON, including inside a code fence", () => {
    expect(validateIntake(JSON.stringify(good)).ok).toBe(true);
    expect(validateIntake("```json\n" + JSON.stringify(good) + "\n```").ok).toBe(true);
  });
  it("rejects text that is not JSON", () => {
    expect(validateIntake("Sure! Here is your workload.")).toEqual({ ok: false, reason: "not_json" });
  });
  it("rejects invalid values: unknown model, share above 1, missing lines", () => {
    const bad = { lines: [{ ...good.lines[0], modelId: "gpt-4" }] };
    expect(validateIntake(JSON.stringify(bad))).toEqual({ ok: false, reason: "invalid_shape" });
    const share = { lines: [{ ...good.lines[0], batchableShare: 3 }] };
    expect(validateIntake(JSON.stringify(share)).ok).toBe(false);
    expect(validateIntake("{}").ok).toBe(false);
  });
  it("rejects an unknown field name in 'inferred'", () => {
    const bad = { lines: [{ ...good.lines[0], inferred: ["colour"] }] };
    expect(validateIntake(JSON.stringify(bad)).ok).toBe(false);
  });
  it("extractJson throws when there is no object", () => {
    expect(() => extractJson("nothing here")).toThrow();
  });
});

describe("abuse guards", () => {
  beforeEach(() => resetGuards());
  it("rate limits per IP within a minute", () => {
    for (let i = 0; i < 5; i++) expect(rateLimit("1.1.1.1", 5, 1000)).toBe(true);
    expect(rateLimit("1.1.1.1", 5, 1000)).toBe(false);
    expect(rateLimit("2.2.2.2", 5, 1000)).toBe(true);
    expect(rateLimit("1.1.1.1", 5, 1000 + 61_000)).toBe(true);
  });
  it("enforces a hard daily call cap and resets the next day", () => {
    const day1 = new Date("2026-12-16T10:00:00Z");
    expect(withinDailyBudget(2, day1)).toBe(true);
    expect(withinDailyBudget(2, day1)).toBe(true);
    expect(withinDailyBudget(2, day1)).toBe(false);
    expect(withinDailyBudget(2, new Date("2026-12-17T00:01:00Z"))).toBe(true);
  });
});

import { extractText, pickProvider } from "../src/lib/llm";

describe("provider handling", () => {
  it("defaults to gemini and only uses anthropic when asked", () => {
    expect(pickProvider({})).toBe("gemini");
    expect(pickProvider({ INTAKE_PROVIDER: "anthropic" })).toBe("anthropic");
    expect(pickProvider({ INTAKE_PROVIDER: "nonsense" })).toBe("gemini");
  });
  it("extracts text from both response shapes and tolerates empty ones", () => {
    expect(extractText("gemini", { candidates: [{ content: { parts: [{ text: "a" }, { text: "b" }] } }] })).toBe("ab");
    expect(extractText("anthropic", { content: [{ type: "text", text: "hi" }] })).toBe("hi");
    expect(extractText("gemini", {})).toBe("");
    expect(extractText("anthropic", {})).toBe("");
  });
});

import { enforceInferred, numbersInText, type IntakeLine } from "../src/lib/intake";

describe("deterministic AI-guess enforcement", () => {
  const text = "We run a support bot, about 40k chats a month, and a nightly job that tags 200k tickets.";
  const base = good.lines[0] as IntakeLine;
  it("reads k / million / comma numbers from the user's text", () => {
    expect(numbersInText("40k chats, 2 million rows, 1,500 tokens, 0.5k")).toEqual([40000, 2_000_000, 1500, 500]);
  });
  it("keeps a number the user wrote un-flagged", () => {
    const [l] = enforceInferred(text, [{ ...base, requestsPerMonth: 40000, inferred: [] }]);
    expect(l!.inferred).not.toContain("requestsPerMonth");
  });
  it("flags a converted number the model forgot to flag (200k x 30)", () => {
    const [l] = enforceInferred(text, [{ ...base, requestsPerMonth: 6_000_000, inferred: [] }]);
    expect(l!.inferred).toContain("requestsPerMonth");
  });
  it("flags token counts the user never stated, without duplicating existing flags", () => {
    const [l] = enforceInferred(text, [{ ...base, requestsPerMonth: 40000, inputTokens: 1500, outputTokens: 250, inferred: ["inputTokens"] }]);
    expect(l!.inferred.filter((f) => f === "inputTokens")).toHaveLength(1);
    expect(l!.inferred).toContain("outputTokens");
  });
});
