export type TaskType = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type Quality = "frontier" | "good_enough" | "cheapest";
export type Tier = 1 | 2 | 3; // 3 = frontier

export interface ModelInfo {
  id: string;
  provider: string;
  /** USD per 1M tokens, copied from the official pricing page (see PRICING_SOURCES.md) */
  inputPerM: number;
  outputPerM: number;
  /** USD per 1M cached input tokens (read). null = provider has no caching */
  cacheReadPerM: number | null;
  /** Multiplier on list price for batch traffic, e.g. 0.5. null = no batch API */
  batchMultiplier: number | null;
  /** Quality tier per task type, sourced in MODEL_TIERS.md */
  tiers: Record<TaskType, Tier>;
}

export interface WorkloadLine {
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: Quality;
  /** 0..1 share of input tokens that is a repeated prefix */
  cachedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24h */
  batchableShare: number;
}

export type Lever = "downgrade" | "caching" | "batch" | "routing" | "committed";

export interface LineResult {
  currentMonthly: number;
  optimisedMonthly: number;
  recommendedModelId: string;
  routedToModelId: string | null;
  savingsByLever: Record<Lever, number>;
}
