## Day 1 — 2026-12-15
**Hours worked:** 7
**Shipped today:** Read the brief and planned the build: Next.js with TypeScript and Tailwind, a deterministic cost engine, AI only for the plain-English intake, and the order of work. Prepared the starting project with Claude's help: a typed cost engine, a first set of tests and a CI workflow. The first commit was pushed just after midnight, so git dates it Day 2.
**Learned:** The cost levers have to be applied in a fixed order (cheaper model, caching, batch, routing, committed discount), each measured on what the previous one left, or savings get counted twice. The business documents (GTM, unit economics, customer interviews) carry the biggest share of the score.
**Stuck on:** The brief is large and I wasn't sure what to build first.
**Tomorrow:** Get CI green, collect official prices, build the form and the results page.

## Day 2 — 2026-12-16
**Hours worked:** 6
**Shipped today:** Fixed the first failing CI run: the repo had a pnpm lockfile but the workflow used npm, so I switched to npm and committed package-lock.json. Collected prices from the official pages of six providers into catalog.ts and PRICING_SOURCES.md, each dated. Built the Next.js and Tailwind app shell, the workload form with Zod validation and localStorage persistence, the results page with headline numbers, a savings-by-lever chart and top-3 options per line, and the plain-English intake: a prompt, schema validation, a rate limit, a daily call cap and a manual-form fallback, using the free Gemini key.
**Learned:** Mixing package managers breaks the CI cache step. AI output must be parsed and validated in code before the app uses it. Providers price caching and batch differently.
**Stuck on:** The CI lockfile error. A tsconfig.json that ended up with two JSON objects. A CSS file named global.css when the import said globals.css. Only 11 tests ran instead of 14 because catalog.test.ts was never copied into my repo. In my first intake test, the AI turned "200k tickets nightly" into 6,000,000 requests a month without flagging it as a guess.
**Tomorrow:** Make the guess flag reliable, add batch prices, deploy.

## Day 3 — 2026-12-17
**Hours worked:** 7
**Shipped today:** Moved the "AI guess" check into code: any request or token number that does not appear in the user's own text is now flagged, whether or not the model says so. Added verified batch prices for OpenAI, Anthropic and Mistral, and confirmed from Together's documentation that its batch discount does not cover chat models. Added a "your current model" line above each options table, short explanations for levers that come out at $0, a favicon and a contrast fix. Deployed to Vercel: https://llm-cost-optimizer-five.vercel.app/ . Lighthouse on the live mobile site in Incognito: Performance 90, Accessibility 100, Best Practices 100, SEO 100. Sent outreach messages to find three people for the customer conversations.
**Learned:** Prompt rules are soft, so important checks belong in code. Without batch prices my nightly-job example showed $0 batch savings, so missing data silently produced a wrong result. Chrome extensions can distort Lighthouse: my first run scored Performance 72, and the clean Incognito run scored 88 to 90.
**Stuck on:** [a real blocker, or write "nothing major today"]
**Tomorrow:** Real model tiers with a source for each placement, customer conversations, lead capture.