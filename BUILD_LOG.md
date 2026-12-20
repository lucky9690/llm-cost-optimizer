## Day 1 — 2026-12-15
**Hours worked:** 5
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
**Hours worked:** 6
**Shipped today:** Moved the "AI guess" check into code: any request or token number that does not appear in the user's own text is now flagged, whether or not the model says so. Added verified batch prices for OpenAI, Anthropic and Mistral, and confirmed from Together's documentation that its batch discount does not cover chat models. Added a "your current model" line above each options table, short explanations for levers that come out at $0, a favicon and a contrast fix. Deployed to Vercel: https://llm-cost-optimizer-five.vercel.app/ . Lighthouse on the live mobile site in Incognito: Performance 90, Accessibility 100, Best Practices 100, SEO 100. Sent outreach messages to find three people for the customer conversations.
**Learned:** Prompt rules are soft, so important checks belong in code. Without batch prices my nightly-job example showed $0 batch savings, so missing data silently produced a wrong result. Chrome extensions can distort Lighthouse: my first run scored Performance 72, and the clean Incognito run scored 88 to 90.
**Stuck on:** My first Lighthouse run scored only 72 for Performance because Chrome extensions slowed the page. I ran it again in an Incognito window and got 88 to 90. I also did not yet know how I would find three real people who pay for LLM APIs.
**Tomorrow:** Real model tiers with a source for each placement, customer conversations, lead capture.


## Day 4 — 2026-12-18
**Hours worked:** 5
**Shipped today:** Replaced the placeholder model tiers with sourced per-task tiers (MODEL_TIERS.md), using each provider's own "choosing a model" documentation and a public leaderboard, and added tests that fail if the code and the document disagree. Built lead capture: an email form shown only after the results, with a hidden bot trap, a per-IP rate limit and a daily email cap. Reports and leads are stored in two separate Supabase tables, so the public report never contains an email or company, and the server recalculates all numbers itself. Set up Resend for the confirmation email. Built the public report page at /r/<id> with a link preview and a share image. Wrote first drafts of GTM, unit economics, landing copy and metrics.
**Learned:** Saving failed on the live site because I had pasted the database connection string into SUPABASE_URL instead of the project URL; the error log printed my database password, so I reset it and added a check that rejects a wrong URL and never logs credentials. Resend's free test sender only delivers to my own account address, so reviewers will not receive emails; the report link is shown on screen instead. A new route folder was not picked up until I restarted the dev server.
**Stuck on:** Saving a report failed twice. Locally it returned a 502 until I fixed my Supabase settings and read the real error in the terminal. On Vercel it failed again because I had put the database connection string in SUPABASE_URL instead of the project URL, which also printed my database password in the logs; I reset the password, corrected the value and redeployed. The confirmation email first failed because Resend's test sender only delivers to my own account address. The report link showed a 404 until I extracted the new files and restarted the dev server. I have also sent outreach messages for the customer conversations but have no replies yet, so those are not booked.
**Tomorrow:** Customer conversations, README, ARCHITECTURE, TESTS and RETRO, screenshots and a demo video, and choosing a product name.


## Day 5 — 2026-12-19
**Hours worked:** 5
**Shipped today:** Wrote README.md and ARCHITECTURE.md (system diagram, data flow, cost bounds, plan for 10,000 reports a day), TESTS.md, and the retrospective in RETRO.md. Added tests that check the required documents (word limits, the five README decisions, every environment variable documented).
**Learned:** Writing the cost bound down showed that my first estimate used Claude prices, but my default AI model is Gemini, so I recalculated the worst case on the paid Gemini price.
**Stuck on:** The free Gemini tier is limited, and the AI intake failed on the live site with "the AI service had a problem". I could not tell the cause because the error was not logged.
**Tomorrow:** Make the AI intake more robust, try to reach people who pay for LLM APIs, record the video.

## Day 6 — 2026-12-20
**Hours worked:**  4
**Shipped today:** Added a fallback to a second Gemini model when the first is busy, logging of the real error status, clearer error messages, a lower daily cap of 150 AI calls, and tests for all of it. Recorded the demo video and took screenshots.
**Learned:** A free API tier can fail at any time, so the product must fail politely. Every failure path should show a clear message and keep the manual form working.
**Stuck on:** I messaged friends and classmates for the customer conversations, but the people I know do not pay for any LLM API, so I could not complete real conversations.
**Tomorrow:** Final checks and submission.

## Day 7 — 2026-12-21
**Hours worked:** 3
**Shipped today:** Added the demo video link and screenshots to the README, wrote an honest CUSTOMER_CONVERSATIONS.md, ran the final checks (type-check, lint, tests, build, CI, live site) and submitted.
**Learned:** I should have started customer conversations on day one, because they take the longest and I cannot fake them.
**Stuck on:** Nothing major today.
**Tomorrow:** Submitted.