/**
 * Abuse protection for the LLM endpoint. In-memory, so it is per server instance:
 * good enough for the assignment, and ARCHITECTURE.md explains the move to a shared
 * store (e.g. Upstash Redis) for production.
 */
const WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();
let budgetDay = "";
let budgetCalls = 0;

export function rateLimit(ip: string, max = 5, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= max) { hits.set(ip, recent); return false; }
  recent.push(now);
  hits.set(ip, recent);
  return true;
}

/** Hard daily cap on LLM calls, so cost stays bounded no matter what visitors do. */
export function withinDailyBudget(maxCalls: number, now = new Date()): boolean {
  const day = now.toISOString().slice(0, 10);
  if (day !== budgetDay) { budgetDay = day; budgetCalls = 0; }
  if (budgetCalls >= maxCalls) return false;
  budgetCalls += 1;
  return true;
}

export function resetGuards(): void { hits.clear(); budgetDay = ""; budgetCalls = 0; }
