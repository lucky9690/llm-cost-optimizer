# Tests

**Run everything:** `npm install` then `npm test` (vitest). Run one file: `npx vitest run tests/engine.test.ts`.
**CI:** `.github/workflows/ci.yml` runs lint, type-check, tests and the production build on every push to `main`.
**Total:** 65 automated tests in 9 files. Test prices are made up where a test checks maths; the catalog tests check the real data.

The brief asks for 8 or more tests, at least 5 on the cost engine (including one proving levers are not double-counted) and at least 2 on validating LLM output. Where each requirement is met:
- **Cost engine (9 tests):** all 8 in `engine.test.ts`, plus the real-catalog regression in `catalog.test.ts`. The no-double-counting proof is "levers sum exactly to total savings (no double counting)".
- **LLM output validation (14 tests):** the 5 "intake output validation" tests and 4 "AI-guess enforcement" tests in `intake.test.ts`, plus the 5 schema tests in `schema.test.ts`.

## tests/engine.test.ts (8) : cost engine
- computes current cost from per-token prices
- levers sum exactly to total savings (no double counting)
- measures caching savings on the recommended model, not the replaced one
- "must stay frontier" keeps the current model
- applies the committed discount last, on the remainder only
- never reports negative savings for an already-cheap setup
- workload totals equal the sum of lines and lever totals reconcile
- ranks only models meeting the quality bar, cheapest first

## tests/catalog.test.ts (6) : price data and documents
- model ids are unique; at least six providers; sane prices (output at least input, cache cheaper than input)
- regression: a fully batchable nightly job on gpt-6-luna shows batch savings
- MODEL_TIERS.md has a row with the right tiers for every model in the catalog
- PRICING_SOURCES.md mentions every provider

## tests/intake.test.ts (16) : AI intake, validation and abuse guards
- output validation: accepts well-formed JSON (also inside a code fence); rejects non-JSON; rejects unknown model, share above 1 or missing lines; rejects an unknown field in "inferred"; extractJson throws when there is no object
- abuse guards: rate limit per IP per minute; hard daily call cap that resets the next day
- provider handling: defaults to Gemini; reads both response shapes and tolerates empty ones
- failures: moves to a second model when the first is rate limited; never retries real client errors and never makes more than two attempts; clear user messages with no secrets
- AI-guess enforcement: reads "40k" and "2 million" style numbers; keeps numbers the user wrote un-flagged; flags a converted number the model forgot to flag (200k x 30); flags unstated token counts without duplicates

## tests/schema.test.ts (5) : workload validation
- accepts a valid line; rejects shares outside 0 to 1 and negative volumes; rejects unknown models and task types; falls back to one default line on corrupt saved state; round-trips valid saved state

## tests/intake-ui.test.ts (2) : review step helpers
- splits guessed fields away from the form lines; clears the "AI guess" marker only for the edited field and line

## tests/hints.test.ts (4) : why a lever is $0
- explains caching $0 when no prefix was entered, when the recommended model has no cached price; explains batch $0 when nothing can wait; says nothing about the committed discount

## tests/leads.test.ts (11) : lead capture
- input: normalises email and applies defaults; rejects bad emails, unknown spend bands and empty workloads
- storage: totals are recomputed on the server and ids are unguessable; email and company never reach the public report row; the service key goes only in the apikey header for new-style keys; knows when storage is not configured
- email: contains the report link and savings, with an honest subject for efficient setups; skips sending when email is not configured
- budgets: email and AI daily caps do not share a counter
- configuration: accepts a project URL and rejects a database connection string; a wrong URL means "not configured" so no request is made and no credentials are logged

## tests/reportStore.test.ts (4) : public report access
- accepts generated ids and rejects anything that could alter the query; returns null without any network call for a bad id or missing settings; reads only the payload column, never the leads table; headline is honest when there is little to save

## tests/docs.test.ts (9) : required documents
- GTM.md and UNIT_ECONOMICS.md are 300 to 700 words; METRICS.md is 200 to 500; landing copy limits and FAQ requirements; TESTS.md names every test file
- README.md has the live URL and at least 5 decisions, and documents every variable in .env.example; ARCHITECTURE.md has a Mermaid diagram and the required sections; RETRO.md has five answers of 150 to 400 words each

## Not covered by automated tests (checked by hand)
- The React components and the page layout (Lighthouse run on the live mobile site: Performance 90, Accessibility 100, Best Practices 100, SEO 100)
- Live calls to Gemini, Supabase and Resend (these are mocked in tests; I checked the real flow by hand on the live site)
- The share image rendering (checked by opening the image URL and the link preview)
