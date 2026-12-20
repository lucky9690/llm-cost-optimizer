# TokenTrim: free LLM cost optimizer

TokenTrim is a free web tool that shows teams how much they could save on their LLM API bill. A visitor describes their workload in plain English (or fills in a form) and gets a source-backed breakdown of savings from cheaper models, prompt caching, batch pricing, routing and committed capacity, plus a shareable report link. It is built as a lead-generation asset for Meterline (a fictional company) and is aimed at engineers and founders whose LLM bill keeps growing.

- **Live site:** https://llm-cost-optimizer-five.vercel.app/
- **Demo video:** https://drive.google.com/file/d/1wxtnLK9n-_RO46OY-oN4_7ywdfM0DXlN/view?usp=sharing

## Screenshots
![Home page with the plain-English intake](docs/screenshots/01-home.png)
![AI intake with "AI guess" markers for estimated values](docs/screenshots/02-intake.png)
![Results: headline numbers, savings by lever and per-line breakdown](docs/screenshots/03-results.png)
![Shared report page with its link preview](docs/screenshots/04-report-page.png)

## What it does
1. **Plain-English intake:** an LLM turns a description into structured workload lines. Values the model guessed are marked "AI guess", and nothing is calculated until the user reviews them. If the AI fails, the manual form still works.
2. **Cost engine (no AI):** current cost, cheaper model, prompt caching, batch pricing, routing and a flat 20% committed discount, applied in a fixed order so savings are never counted twice. Every price traces to an official page (`PRICING_SOURCES.md`) and every quality tier to a source (`MODEL_TIERS.md`).
3. **Results:** big headline numbers, savings by lever, a per-line breakdown and the top three options. Under $50 a month it says the setup is already efficient; over $1,000 a month it offers a call.
4. **Save and share:** email is asked only after the results. Each saved report gets a public link with a share image; email and company are never shown on it.

## Quick start
```bash
npm install
cp .env.example .env.local     # on Windows: copy .env.example .env.local, then fill in the values
npm run dev                    # http://localhost:3000
npm test                       # lint-free, type-checked tests (see TESTS.md)
npm run build
```
Create the two database tables once by running `supabase/schema.sql` in the Supabase SQL editor.

### Environment variables
All are server-only. Never commit real values.

| Variable | Purpose |
|---|---|
| `INTAKE_PROVIDER` | `gemini` (default, has a free tier) or `anthropic` |
| `GEMINI_API_KEY` | key for the Gemini provider |
| `ANTHROPIC_API_KEY` | key for the Anthropic provider |
| `INTAKE_MODEL` | optional model override for the intake call |
| `INTAKE_MAX_DAILY_CALLS` | hard daily cap on AI calls (default 150) |
| `SUPABASE_URL` | the project URL, `https://<project>.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | the secret key, used only on the server |
| `RESEND_API_KEY` | key for the confirmation email |
| `EMAIL_FROM` | sender address, for example `onboarding@resend.dev` |
| `MAX_DAILY_EMAILS` | hard daily cap on emails (default 80) |

### Deploy
Import the repository in Vercel (framework: Next.js), add the variables above for the Production environment, and deploy. Variables are read at start-up, so redeploy after changing any of them.

## Decisions
1. **AI only where it helps.** The LLM is used for the plain-English intake and nowhere else. All costs and recommendations are deterministic TypeScript, so they are testable, free to run and explainable. Trade-off: the intake can misread a description, so every value goes through a review step and a schema check.
2. **A fixed lever order.** Cheaper model, then caching, batch, routing, and the committed discount last, each measured on what the previous lever left. This guarantees no double counting (a test proves the levers sum to the total). Trade-off: the model is chosen by list price before caching and batch, so a model with a large cache discount could occasionally win after the levers.
3. **Conservative savings.** Batch is priced without caching, cache-write cost is ignored, DeepSeek is priced at peak hours, and batch savings are counted only where a provider's own documentation shows a discount (so none for Together's chat models). Trade-off: some real savings are understated.
4. **Code enforces what the prompt only asks for.** The prompt tells the model to flag guessed numbers, but when a re-test showed it sometimes did not, I added a code check that flags any volume number missing from the user's own text. Trade-off: a few extra "AI guess" tags on numbers the user did write in an unusual form.
5. **Simple abuse protection first.** Rate limits and daily caps are in memory, per server instance, and emails use Resend's test sender, which only delivers to my own address. Trade-off: these reset on restart, and reviewers see the report link on screen but do not receive the email. A shared store and a verified domain are the first changes before a real launch (see `ARCHITECTURE.md`).

## Known limits
Prices and tiers are a snapshot dated in `PRICING_SOURCES.md`. Together has no batch discount for the chat models in the catalog. Estimates are not quotes. Tier placements for some task types rest on provider guidance because no public leaderboard covers them.

## Documents
`ARCHITECTURE.md` · `BUILD_LOG.md` · `RETRO.md` · `TESTS.md` · `PRICING_SOURCES.md` · `MODEL_TIERS.md` · `PROMPTS.md` · `GTM.md` · `UNIT_ECONOMICS.md` · `CUSTOMER_CONVERSATIONS.md` · `LANDING_COPY.md` · `METRICS.md`
