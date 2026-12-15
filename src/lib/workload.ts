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
