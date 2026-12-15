import { z } from "zod";
import { CATALOG } from "./catalog";

export const TASKS = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
export const QUALITIES = ["frontier", "good_enough", "cheapest"] as const;

/** Single source of truth for a workload line. Reused to validate LLM intake output (Day 4). */
export const workloadLineSchema = z.object({
  modelId: z.string().refine((id) => CATALOG.some((m) => m.id === id), "unknown model"),
  requestsPerMonth: z.number().int().min(0).max(10_000_000_000),
  inputTokens: z.number().min(0).max(2_000_000),
  outputTokens: z.number().min(0).max(2_000_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  cachedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const workloadSchema = z.array(workloadLineSchema).min(1).max(10);
export type ValidWorkload = z.infer<typeof workloadSchema>;
