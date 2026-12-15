# Tests
Run: `npm test` (vitest). Test prices are fictional; they verify the maths only.
## tests/engine.test.ts (cost engine)
- computes current cost from per-token prices
- lever savings sum exactly to total savings (no double counting)
- caching savings measured on the recommended model, not the replaced one
- "must stay frontier" keeps the current model
- committed discount applied last, on the remainder only
- no negative savings for an already-cheap setup
## TODO: 2+ tests on LLM output validation (Zod schema), Day 4
