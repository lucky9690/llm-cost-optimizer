import { describe, it, expect } from "vitest";
import { getReport, isValidReportId, shareHeadline } from "../src/lib/reportStore";
import { buildReportPayload } from "../src/lib/reports";
import { newLine } from "../src/lib/workload";

describe("public report access", () => {
  it("accepts generated ids and rejects anything that could alter the query", () => {
    expect(isValidReportId("aB3-_xYz12Q")).toBe(true);
    expect(isValidReportId("short")).toBe(false);
    expect(isValidReportId("abc&select=*&id=neq.1")).toBe(false);
    expect(isValidReportId("../../etc/passwd")).toBe(false);
  });
  it("returns null without touching the network for a bad id or missing config", async () => {
    let called = false;
    const f = (async () => { called = true; return new Response("[]"); }) as unknown as typeof fetch;
    expect(await getReport("bad id!", { SUPABASE_URL: "https://x", SUPABASE_SERVICE_ROLE_KEY: "k" }, f)).toBeNull();
    expect(await getReport("aB3-_xYz12Q", {}, f)).toBeNull();
    expect(called).toBe(false);
  });
  it("reads only the payload column, never the leads table", async () => {
    const payload = buildReportPayload([newLine()]);
    let url = "";
    const f = (async (u: string) => { url = u; return new Response(JSON.stringify([{ payload }])); }) as unknown as typeof fetch;
    const got = await getReport("aB3-_xYz12Q", { SUPABASE_URL: "https://x.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "sb_secret_1" }, f);
    expect(got?.totals.currentMonthly).toBe(payload.totals.currentMonthly);
    expect(url).toContain("/rest/v1/reports?");
    expect(url).not.toContain("leads");
  });
  it("headline is honest when there is little to save", () => {
    const efficient = buildReportPayload([{ ...newLine(), modelId: "gpt-6-luna", quality: "cheapest", requestsPerMonth: 10 }]);
    expect(shareHeadline(efficient)).toMatch(/already efficient/);
    const big = buildReportPayload([{ ...newLine(), requestsPerMonth: 5_000_000 }]);
    expect(shareHeadline(big)).toMatch(/Save about/);
  });
});
