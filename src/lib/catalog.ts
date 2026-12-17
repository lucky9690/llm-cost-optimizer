import type { ModelInfo, TaskType, Tier } from "./types";

/**
 * Prices are USD per 1M tokens, copied from official pricing pages on 2026-12-16.
 * Sources and URLs: PRICING_SOURCES.md.
 *
 * `tiers` are documented, with a source and a judgment note per model, in MODEL_TIERS.md.
 * Keep the two files in sync.
 *
 * `batchMultiplier: null` means "no batch price verified yet" (or provider has no
 * batch mode). The engine then does not count batch savings for that model.
 */
const flat = (t: Tier): Record<TaskType, Tier> => ({
  chat: t, classification: t, summarisation: t, code: t, rag: t, agentic: t,
});
/** Per-task tiers, in the order chat, classification, summarisation, code, RAG, agentic. Sources: MODEL_TIERS.md. */
const tiers = (chat: Tier, classification: Tier, summarisation: Tier, code: Tier, rag: Tier, agentic: Tier): Record<TaskType, Tier> =>
  ({ chat, classification, summarisation, code, rag, agentic });

export const PRICES_CHECKED_ON = "2026-12-16";

export const CATALOG: ModelInfo[] = [
  // OpenAI: Standard, Short context (<= 272k input tokens)
  { id: "gpt-6.3-astra", provider: "OpenAI", inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4, batchMultiplier: 0.5, tiers: flat(3) },
  { id: "gpt-6.2-sol", provider: "OpenAI", inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, batchMultiplier: 0.5, tiers: flat(2) },
  { id: "gpt-6-luna", provider: "OpenAI", inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, batchMultiplier: 0.5, tiers: tiers(1, 2, 2, 1, 1, 1) },

  // Anthropic (Haiku: rate for prompts up to 100k tokens)
  { id: "claude-fable-5.2", provider: "Anthropic", inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.2, batchMultiplier: 0.5, tiers: flat(3) },
  { id: "claude-sonnet-5.5", provider: "Anthropic", inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, batchMultiplier: 0.5, tiers: flat(2) },
  { id: "claude-haiku-5.5", provider: "Anthropic", inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, batchMultiplier: 0.5, tiers: tiers(1, 2, 1, 1, 1, 1) },

  // Google Gemini (Standard; implicit caching only). Batch tab = exactly half, seen for the three Gemini 4 models.
  { id: "gemini-4-carbon", provider: "Google", inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, batchMultiplier: 0.5, tiers: flat(3) },
  { id: "gemini-4-neon", provider: "Google", inputPerM: 3, outputPerM: 15, cacheReadPerM: 0.15, batchMultiplier: 0.5, tiers: flat(3) },
  { id: "gemini-4-hydrogen", provider: "Google", inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.075, batchMultiplier: 0.5, tiers: flat(2) },
  { id: "gemini-3.5-flash-lite", provider: "Google", inputPerM: 0.3, outputPerM: 2.5, cacheReadPerM: 0.03, batchMultiplier: null, tiers: tiers(1, 2, 1, 1, 1, 1) },

  // Mistral (Standard prices; batch = 0.5 read from the Batch tab, every row exactly half). TODO: confirm mid-tier model.
  { id: "mistral-large-4", provider: "Mistral", inputPerM: 0.7, outputPerM: 2.1, cacheReadPerM: 0.07, batchMultiplier: 0.5, tiers: flat(2) },
  { id: "ministral-3-14b", provider: "Mistral", inputPerM: 0.2, outputPerM: 0.2, cacheReadPerM: null, batchMultiplier: 0.5, tiers: flat(1) },
  { id: "ministral-3-3b", provider: "Mistral", inputPerM: 0.1, outputPerM: 0.1, cacheReadPerM: null, batchMultiplier: 0.5, tiers: flat(1) },

  // DeepSeek: PEAK-hour list prices (off-peak is exactly half). Only two models exist; no batch mode.
  { id: "deepseek-v4-pro", provider: "DeepSeek", inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, batchMultiplier: null, tiers: flat(2) },
  { id: "deepseek-flash", provider: "DeepSeek", inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, batchMultiplier: null, tiers: flat(2) },

  // Together AI serverless (hosted open-weight). TODO: confirm each model's weights are actually open.
  { id: "kimi-k3.1-pro", provider: "Together", inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.2, batchMultiplier: null, tiers: flat(2) },
  { id: "glm-5.3", provider: "Together", inputPerM: 1.26, outputPerM: 3.96, cacheReadPerM: 0.234, batchMultiplier: null, tiers: flat(2) },
  { id: "qwen3.8-flash", provider: "Together", inputPerM: 0.15, outputPerM: 0.47, cacheReadPerM: null, batchMultiplier: null, tiers: flat(1) },
];
