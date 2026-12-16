import type { WorkloadLine } from "./types";
import { workloadSchema } from "./schema";

export const STORAGE_KEY = "tokentrim:workload:v1";

export function newLine(): WorkloadLine {
  return {
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 10_000,
    inputTokens: 1_000,
    outputTokens: 300,
    task: "chat",
    quality: "good_enough",
    cachedPrefixShare: 0,
    batchableShare: 0,
  };
}

/** Parse saved form state. Anything missing or invalid falls back to one default line. */
export function parseStored(raw: string | null): WorkloadLine[] {
  if (!raw) return [newLine()];
  try {
    const result = workloadSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : [newLine()];
  } catch {
    return [newLine()];
  }
}

import type { IntakeLine } from "./intake";

/** Split validated intake output into plain form lines and per-line "AI guess" field names. */
export function splitIntake(items: IntakeLine[]): { lines: WorkloadLine[]; inferred: string[][] } {
  const lines: WorkloadLine[] = [];
  const inferred: string[][] = [];
  for (const { inferred: guessed, ...line } of items) {
    lines.push(line);
    inferred.push(guessed);
  }
  return { lines, inferred };
}

/** Once the user edits a field, it is no longer a guess. */
export function clearGuess(inferred: string[][], index: number, fields: string[]): string[][] {
  return inferred.map((f, i) => (i === index ? f.filter((x) => !fields.includes(x)) : f));
}
