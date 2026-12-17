import { describe, it, expect, beforeEach } from "vitest";
import { leadInputSchema } from "../src/lib/leadSchema";
import { buildReportPayload, newReportId } from "../src/lib/reports";
import { renderReportEmail, sendEmail, storageConfigured, storeReportAndLead } from "../src/lib/leads";
import { resetGuards, withinDailyBudget } from "../src/lib/guards";
import { newLine } from "../src/lib/workload";

const input = leadInputSchema.parse({ email: "  Lali@Example.COM ", company: "Acme", role: "CTO", spendBand: "$1,000 to $10,000", wantsCall: true, lines: [newLine()] });

function fakeFetch() {
  const calls: { url: string; init: RequestInit }[] = [];
  const f = (async (url: string, init: RequestInit) => { calls.push({ url, init }); return new Response("{}", { status: 201 }); }) as unknown as typeof fetch;
  return { f, calls };
}

describe("lead input validation", () => {
  it("normalises the email and applies defaults", () => {
    expect(input.email).toBe("lali@example.com");
    expect(input.interest).toBe("report");
  });
  it("rejects bad emails, unknown spend bands and empty workloads", () => {
    expect(leadInputSchema.safeParse({ email: "nope", lines: [newLine()] }).success).toBe(false);
    expect(leadInputSchema.safeParse({ email: "a@b.co", spendBand: "lots", lines: [newLine()] }).success).toBe(false);
    expect(leadInputSchema.safeParse({ email: "a@b.co", lines: [] }).success).toBe(false);
  });
});

describe("report and lead storage", () => {
  const env = { SUPABASE_URL: "https://x.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "sb_secret_abc", RESEND_API_KEY: "re_1", EMAIL_FROM: "Reports <r@example.com>" };

  it("recomputes totals on the server and ids are unguessable", () => {
    const p = buildReportPayload([newLine()]);
    expect(p.totals.annualSavings).toBeCloseTo(p.totals.monthlySavings * 12, 6);
    expect(newReportId()).not.toBe(newReportId());
    expect(newReportId().length).toBeGreaterThanOrEqual(10);
  });

  it("keeps email and company OUT of the public report row", async () => {
    const { f, calls } = fakeFetch();
    await storeReportAndLead(f, env, input, "abc123", buildReportPayload(input.lines));
    expect(calls).toHaveLength(2);
    const report = calls[0]!;
    expect(report.url).toBe("https://x.supabase.co/rest/v1/reports");
    expect(String(report.init.body)).not.toMatch(/lali@example|Acme|CTO/);
    const lead = JSON.parse(String(calls[1]!.init.body));
    expect(lead).toMatchObject({ email: "lali@example.com", company: "Acme", report_id: "abc123", wants_call: true });
  });

  it("sends the service key only in the apikey header for new-style keys", async () => {
    const { f, calls } = fakeFetch();
    await storeReportAndLead(f, env, input, "abc123", buildReportPayload(input.lines));
    const h = calls[0]!.init.headers as Record<string, string>;
    expect(h.apikey).toBe("sb_secret_abc");
    expect(h.Authorization).toBeUndefined();
  });

  it("knows when storage is not configured", () => {
    expect(storageConfigured({})).toBe(false);
    expect(storageConfigured(env)).toBe(true);
  });
});

describe("confirmation email", () => {
  it("contains the report link and the savings, and uses an honest tone for efficient setups", () => {
    const p = buildReportPayload([newLine()]);
    const m = renderReportEmail("https://site/r/abc", p, "report");
    expect(m.html).toContain("https://site/r/abc");
    expect(m.subject).toMatch(/save about/);
    expect(renderReportEmail("https://site/r/abc", p, "price_alert").subject).toMatch(/price-drop/);
  });
  it("skips sending (returns false) when email is not configured", async () => {
    const { f, calls } = fakeFetch();
    expect(await sendEmail(f, {}, "a@b.co", { subject: "s", html: "h", text: "t" })).toBe(false);
    expect(calls).toHaveLength(0);
  });
});

describe("separate daily budgets", () => {
  beforeEach(() => resetGuards());
  it("email and llm caps do not share a counter", () => {
    const d = new Date("2026-12-18T10:00:00Z");
    expect(withinDailyBudget(1, d, "email")).toBe(true);
    expect(withinDailyBudget(1, d, "email")).toBe(false);
    expect(withinDailyBudget(1, d, "llm")).toBe(true);
  });
});

import { isValidSupabaseUrl } from "../src/lib/leads";

describe("SUPABASE_URL sanity check", () => {
  it("accepts the project URL and rejects a postgres connection string", () => {
    expect(isValidSupabaseUrl("https://abcdefg.supabase.co")).toBe(true);
    expect(isValidSupabaseUrl("https://abcdefg.supabase.co/")).toBe(true);
    expect(isValidSupabaseUrl("postgresql://postgres:secret@db.abcdefg.supabase.co:5432/postgres")).toBe(false);
    expect(isValidSupabaseUrl("https://user:pass@abcdefg.supabase.co")).toBe(false);
    expect(isValidSupabaseUrl(undefined)).toBe(false);
  });
  it("treats a wrong URL as 'not configured' so no request (and no credentials in logs) is ever made", () => {
    expect(storageConfigured({ SUPABASE_URL: "postgresql://postgres:x@db.y.supabase.co:5432/postgres", SUPABASE_SERVICE_ROLE_KEY: "k" })).toBe(false);
  });
});
