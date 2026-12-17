# Model tiers

Tier 3 = frontier. Tier 2 = good enough for most real work. Tier 1 = cheapest that works for simple tasks.
The engine uses these like this: "must stay frontier" needs tier 3, "good enough is fine" needs tier 2 or higher,
"cheapest that works" accepts tier 1 or higher. The values live in `src/lib/catalog.ts` and must match this file.

Order of columns below: chat / classification / summarisation / code / RAG / agentic. Checked 2026-12-18.

## How I placed models (rules)
1. **Provider's own guidance first.** Each provider's "choosing a model" documentation says which class of model it recommends for which job.
2. **Public leaderboard second.** Artificial Analysis Intelligence Index (https://artificialanalysis.ai/models) and its Coding Agent Index (https://artificialanalysis.ai/agents/coding-agents). Index versions change and scores move between versions (a model can drop 10+ points when a new version ships), so I used it for ordering only, not for exact thresholds.
3. **Small models are only tier 2 for a task when a provider document names that task for them** (for example classification or extraction). Otherwise tier 1.
4. Where neither source speaks, I say so under "judgment".

## Placements
| Model | Tiers | Source | Judgment |
|---|---|---|---|
| gpt-6.3-astra | 3/3/3/3/3/3 | OpenAI model selection: "Choose Astra for demanding engineering or analysis" https://developers.openai.com/api/docs/guides/model-selection | Provider flagship. |
| gpt-6.2-sol | 2/2/2/2/2/2 | Same page: "For most API workflows, start with Sol". | Everyday workhorse. Code is tier 2, not 3, because the same page sends demanding engineering to Astra. |
| gpt-6-luna | 1/2/2/1/1/1 | Same page: "Use Luna for small, repeatable tasks"; OpenAI's GPT-6 guide names extracting invoice fields, classifying requests and structured summaries https://www.openai.com/index/practical-guide-building-gpt-6/ | Tier 2 only for classification and summarisation. Artificial Analysis scores Luna at max effort close to larger open models, but max effort costs far more tokens, so I follow OpenAI's own positioning. |
| claude-fable-5.2 | 3/3/3/3/3/3 | Anthropic: "Anthropic's most capable model... demanding reasoning and long-horizon agentic work" https://platform.claude.com/docs/en/about-claude/models/choosing-a-model | Provider flagship. |
| claude-sonnet-5.5 | 2/2/2/2/2/2 | Anthropic pricing page description: "best combination of speed and intelligence"; Anthropic's model guide lists Sonnet for everyday tasks and high-volume sub-agents https://claude.com/blog/claude-models-explained-choosing-the-best-model-for-your-use-case | Opus 5.5 is not in the catalog; adding it would sit between Sonnet and Fable. |
| claude-haiku-5.5 | 1/2/1/1/1/1 | Anthropic pricing page: Haiku is "for high-volume, latency-sensitive tasks such as classification, extraction, and routing" https://platform.claude.com/docs/en/about-claude/pricing | Tier 2 for classification only. |
| gemini-4-carbon | 3/3/3/3/3/3 | Google "Choosing a model": Carbon "for your hardest problems" https://aistudio.google.com/docs/choosing-a-model ; Artificial Analysis posted that Carbon became #1 on its Intelligence Index v5 | Provider flagship. |
| gemini-4-neon | 3/3/3/3/3/3 | Same Google page: Neon "frontier-level intelligence with fast end-to-end task completion", between Hydrogen and Carbon | Judgment: treated as frontier because Google describes it that way and a tech-press report cites Neon at 61 vs Carbon at 60 on the Artificial Analysis index. Not verified by me on the leaderboard itself. |
| gemini-4-hydrogen | 2/2/2/2/2/2 | Same Google page: "Start here for most new projects"; everyday coding and agentic workflows | |
| gemini-3.5-flash-lite | 1/2/1/1/1/1 | Google pricing page: "cost-efficient... high-volume agentic tasks, translation, and simple data processing" https://aistudio.google.com/docs/pricing | Tier 2 for classification (simple data processing) only. |
| mistral-large-4 | 2/2/2/2/2/2 | Artificial Analysis: Large 4 trails several Chinese open models and the US frontier models on the Intelligence Index https://artificialanalysis.ai/models/mistral-large-4 ; Coding Agent Index ties it with GPT-6.1 Terra-class results | Judgment: strong but not frontier. Tier 2. |
| ministral-3-14b | 1/1/1/1/1/1 | No benchmark or provider guidance found for these tasks. | Judgment: small model, no evidence it meets a "good enough" bar, so tier 1. |
| ministral-3-3b | 1/1/1/1/1/1 | Same. | Same. |
| deepseek-v4-pro | 2/2/2/2/2/2 | Artificial Analysis open-weights comparison https://artificialanalysis.ai/models/open-source (V4 Pro 0813 scored 36 in one index version) | |
| deepseek-flash | 2/2/2/2/2/2 | Same page (V4.1 Flash scored 39, above V4 Pro in that version) | Judgment: the "Flash" model scores at or above "Pro" on this index, so both are tier 2. |
| kimi-k3.1-pro | 2/2/2/2/2/2 | Artificial Analysis open-weights comparison: Kimi K3.1 Pro is the top open model but about 12 points behind the best closed models | Judgment: tier 2, not 3. Weights status: see open-weight check in PRICING_SOURCES.md. |
| glm-5.3 | 2/2/2/2/2/2 | Artificial Analysis open-weights comparison (same page) | |
| qwen3.8-flash | 1/1/1/1/1/1 | No benchmark found in my search. | Judgment: unknown quality, so tier 1. Replace if you find a source. |

## Known limits
- No single benchmark covers all six task types. Classification and RAG have no widely used public leaderboard, so those placements rely on provider guidance.
- Leaderboard numbers change with each index version, so every reader should re-check before relying on a threshold.
