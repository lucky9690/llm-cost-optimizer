# Architecture

## System diagram
```mermaid
flowchart LR
  U["Visitor browser"] -->|"plain-English text"| I["API: intake"]
  I --> G["Guards: rate limit, 1000-char cap, daily call cap"]
  G --> L["LLM: Gemini (default) or Claude"]
  L --> V["Zod validation + code check for AI guesses"]
  V -->|"lines + AI-guess flags"| F["Review form (manual form always works)"]
  F -->|"Calculate"| E["Cost engine: pure TypeScript, no AI"]
  E --> R["Results page"]
  R -->|"email + validated lines"| LD["API: leads"]
  LD --> E2["Recompute numbers on the server"]
  E2 --> DB[("Supabase: reports (public) and leads (private)")]
  LD --> M["Resend: confirmation email"]
  DB --> P["Public report page + share image"]
```

## Data flow, from plain English to a final report
1. The visitor types a description (up to 1,000 characters). The intake endpoint checks the per-IP rate limit, the length and the daily call cap.
2. One LLM call returns JSON. The prompt lists only models from the catalog, so the list cannot drift from the data.
3. The answer is parsed and validated with the same Zod schema the form uses. Invalid or unreadable answers are rejected and the user is told to use the manual form.
4. A code check then marks any request or token number that does not appear in the user's own text as an "AI guess", whatever the model said.
5. The user reviews and edits the form. Only then does the cost engine run, in the browser, on validated numbers.
6. The engine applies levers in a fixed order (cheaper model, caching, batch, routing, committed discount), each on what the previous one left.
7. If the user saves the report, the server validates the input again, **recomputes every number itself** and stores a snapshot (with the date prices were checked) in `reports`. The email and company go to a separate `leads` table that the public page never reads.
8. The public page at `/r/<id>` reads only the snapshot and generates the link preview and share image.

## Why this stack
- **Next.js and TypeScript:** one repository for the interface, the API routes and the share image generator, with a free deployment on Vercel. A single Zod schema validates form input, saved state, AI output and lead input.
- **Tailwind:** fast to build and accessible by default. Lighthouse on the live mobile site: Performance 90, Accessibility 100, Best Practices 100, SEO 100.
- **Supabase (Postgres):** a real database on a free tier. Row Level Security is on with no policies, so only the server key can read or write; the browser never talks to the database.
- **Resend:** a transactional email service with a simple API on a free tier.
- **No heavy libraries:** the database and email are called with `fetch`, so there is little to install, audit or break, and the code is easy to test with a fake `fetch`.

## How LLM cost and latency stay bounded
- A small, cheap model (Gemini free tier by default; Claude Haiku as an alternative), `temperature` 0 and a capped output length.
- Input is capped at 1,000 characters, which is roughly 250 tokens; the prompt is about 500 tokens.
- A rate limit of 5 AI requests per minute per IP, and a hard daily cap of 150 requests. The free Gemini tier costs $0 but has its own usage limits, so the call can fail when it is busy. Worst case on a **paid** plan: about 1,000 input tokens and at most 1,500 output tokens (which also counts thinking tokens) is about $0.013 per call on the larger Gemini model, so the cap bounds spend at roughly **$2 a day**, below the $5 limit. A cheaper model or Claude Haiku costs less.
- At most two attempts per request: the main model, then a second cheaper Gemini model only if the first is busy or down. Each attempt has a 12 second timeout. Any failure returns a clear message (for example "the free tier is busy") and the manual form still works, so the tool never depends on the AI.
- Everything after intake (the engine, the report, the page) makes no LLM calls.

## What I would change to handle 10,000 reports a day
That is about 7 a minute on average, with spikes several times higher.
- **Shared limits:** the rate limit and daily caps are in memory per server instance today. Move them to a shared store such as Upstash Redis so limits hold across many instances and restarts.
- **Email:** queue sends in a background job with retries, verify a domain so anyone can receive mail, and respect the provider's daily limit.
- **Database:** add indexes (report id is already the key), a retention policy for old leads, and a read replica or cache if reads grow.
- **Report pages and share images:** reports never change, so serve them from a CDN with long cache lifetimes instead of fetching on every view.
- **AI intake:** cache answers for repeated descriptions, add a bot challenge (for example Cloudflare Turnstile), alert on the fallback rate, and move to a paid tier with a second provider as a backup.
- **Abuse and privacy:** per-account limits, monitoring and alerts, and a clear data-deletion path for saved leads.
