# Pricing sources
All prices: USD per 1M tokens, Standard tier, read from the official page and checked 2026-12-16.

## OpenAI
- gpt-6.3-astra: input $8 / output $40 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- gpt-6.2-sol: input $2 / output $10 — same URL — checked 2026-12-16
- gpt-6-luna: input $0.10 / output $0.50 — same URL — checked 2026-12-16
- Prompt caching (cached input): astra $0.40, sol $0.10, luna $0.01 — same URL — checked 2026-12-16
- Note: "Short" context (up to 272k input tokens) rates used. Batch/Flex price: NOT YET RECORDED.

## Anthropic
- Claude Fable 5.2: input $8 / output $40 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Sonnet 5.5: input $2 / output $10 — same URL — checked 2026-12-16
- Claude Haiku 5.5: input $0.10 / output $0.50 (prompts up to 100k tokens; $0.50 / $2.50 above) — same URL — checked 2026-12-16
- Prompt caching, hits and refreshes: Fable $0.20, Sonnet $0.10, Haiku $0.01 (5m write: Fable $10, Sonnet $2.50, Haiku $0.125) — same URL — checked 2026-12-16
- Engine uses cache READ price only; cache WRITE cost is ignored (documented limitation). Batch price: NOT YET RECORDED.

## Google
- gemini-4-carbon: input $4 / output $20 / cache $0.20; Batch $2 / $10 / $0.10 — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- gemini-4-neon: input $3 / output $15 / cache $0.15; Batch $1.50 / $7.50 / $0.075 — same URL — checked 2026-12-16
- gemini-4-hydrogen: input $1.50 / output $7.50 / cache $0.075; Batch $0.75 / $3.75 / $0.0375 — same URL — checked 2026-12-16
- gemini-3.5-flash-lite: input $0.30 / output $2.50 / cache $0.03 — same URL — checked 2026-12-16 (Batch tab not captured)
- Implicit caching only (explicit not supported). Page states Batch API = 50% cost reduction.

## Mistral
- Mistral Large 4: input $0.70 / cached $0.07 / output $2.10 — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Ministral 3 (14B): input $0.20 / output $0.20 — same URL — checked 2026-12-16
- Ministral 3 (3B): input $0.10 / output $0.10 — same URL — checked 2026-12-16
- TODO: confirm mid-tier model, batch prices.

## DeepSeek
- deepseek-v4-pro: PEAK input (cache miss) $1.32 / cache hit $0.044 / output $3.96 (off-peak is half) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- deepseek-flash: PEAK input $0.30 / cache hit $0.006 / output $1.20 (off-peak is half) — same URL — checked 2026-12-16
- Only two models are offered. No batch mode listed.

## Open-weight, hosted (Together AI)
- Kimi K3.1 Pro: input $2.00 / cached $0.20 / output $10.00 — https://www.together.ai/pricing — checked 2026-12-16
- GLM-5.3: input $1.26 / cached $0.234 / output $3.96 — same URL — checked 2026-12-16
- Qwen3.8 Flash: input $0.15 / output $0.47 (no cached price shown) — same URL — checked 2026-12-16
- TODO: verify each model's weights are openly released (model cards). Batch price not recorded.
