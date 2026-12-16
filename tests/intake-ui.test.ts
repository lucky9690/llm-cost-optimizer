import { describe, it, expect } from "vitest";
import { clearGuess, newLine, splitIntake } from "../src/lib/workload";

describe("intake review helpers", () => {
  it("splits guessed fields away from the form lines", () => {
    const { lines, inferred } = splitIntake([{ ...newLine(), inferred: ["inputTokens", "quality"] }]);
    expect(lines[0]).toEqual(newLine());
    expect("inferred" in lines[0]!).toBe(false);
    expect(inferred).toEqual([["inputTokens", "quality"]]);
  });
  it("clears the AI-guess marker only for the edited field and line", () => {
    const out = clearGuess([["inputTokens", "quality"], ["task"]], 0, ["inputTokens"]);
    expect(out).toEqual([["quality"], ["task"]]);
  });
});
