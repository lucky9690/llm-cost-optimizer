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

import { readdirSync } from "node:fs";

describe("TESTS.md stays complete", () => {
  it("names every test file in the tests folder", () => {
    const doc = readFileSync("TESTS.md", "utf8");
    for (const f of readdirSync("tests").filter((n) => n.endsWith(".test.ts"))) expect(doc, f).toContain(`tests/${f}`);
  });
});

describe("README and ARCHITECTURE are complete", () => {
  it("README links the live site and lists at least 5 numbered decisions", () => {
    const md = read("README.md");
    expect(md).toContain("https://llm-cost-optimizer-five.vercel.app/");
    const decisions = md.split("## Decisions")[1]?.split(/\n## /)[0] ?? "";
    expect((decisions.match(/^\d+\. /gm) ?? []).length).toBeGreaterThanOrEqual(5);
  });
  it("README documents every variable in .env.example", () => {
    const md = read("README.md");
    const names = read(".env.example").split("\n").map((l) => l.match(/^([A-Z_]+)=/)?.[1]).filter(Boolean) as string[];
    expect(names.length).toBeGreaterThan(5);
    for (const n of names) expect(md, n).toContain(n);
  });
  it("ARCHITECTURE has a Mermaid diagram and the required sections", () => {
    const md = read("ARCHITECTURE.md");
    expect(md).toContain("```mermaid");
    for (const h of ["## Data flow", "## Why this stack", "## How LLM cost and latency stay bounded", "## What I would change to handle 10,000 reports a day"]) expect(md, h).toContain(h);
  });
});

describe("RETRO.md answers all five questions", () => {
  it("has five sections of 150 to 400 words each", () => {
    const md = read("RETRO.md");
    const parts = md.split(/\n## Question \d: /).slice(1);
    expect(parts).toHaveLength(5);
    for (const [i, part] of parts.entries()) {
      const n = words(part.split("\n").slice(1).join(" "));
      expect(n, `question ${i + 1}`).toBeGreaterThanOrEqual(150);
      expect(n, `question ${i + 1}`).toBeLessThanOrEqual(400);
    }
  });
});
