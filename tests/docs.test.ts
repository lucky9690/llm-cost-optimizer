import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const read = (f: string) => readFileSync(f, "utf8");
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const section = (md: string, heading: string) => md.split(heading)[1]?.split(/\n## /)[0]?.trim() ?? "";

describe("required documents meet the brief's limits", () => {
  it("GTM.md is 300 to 700 words", () => { const n = words(read("GTM.md")); expect(n).toBeGreaterThanOrEqual(300); expect(n).toBeLessThanOrEqual(700); });
  it("UNIT_ECONOMICS.md is 300 to 700 words", () => { const n = words(read("UNIT_ECONOMICS.md")); expect(n).toBeGreaterThanOrEqual(300); expect(n).toBeLessThanOrEqual(700); });
  it("METRICS.md is 200 to 500 words", () => { const n = words(read("METRICS.md")); expect(n).toBeGreaterThanOrEqual(200); expect(n).toBeLessThanOrEqual(500); });
  it("landing copy: hero 10 words or fewer, subheadline 25 or fewer, 5+ FAQ with the two required questions", () => {
    const md = read("LANDING_COPY.md");
    expect(words(section(md, "## Hero headline (8 words)"))).toBeLessThanOrEqual(10);
    const sub = md.split("## Subheadline")[1]?.split("\n")[1] ?? "";
    expect(words(sub)).toBeLessThanOrEqual(25);
    const faq = md.split("## FAQ")[1] ?? "";
    expect((faq.match(/^\*\*.+\?\*\*$/gm) ?? []).length).toBeGreaterThanOrEqual(5);
    expect(faq).toContain("Is my data stored?");
    expect(faq).toContain("How accurate is this?");
    expect(md).toMatch(/MOCKED/);
  });
});
