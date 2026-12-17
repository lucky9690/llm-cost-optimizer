/**
 * Abuse protection. In-memory, so it is per server instance: good enough for the assignment,
 * and ARCHITECTURE.md explains the move to a shared store (e.g. Upstash Redis) for production.
 */
const WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();
const budgets = new Map<string, { day: string; calls: number }>();

export function rateLimit(ip: string, max = 5, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= max) { hits.set(ip, recent); return false; }
  recent.push(now);
  hits.set(ip, recent);
  return true;
}

/** Hard daily cap, per named budget (e.g. "llm" for AI calls, "email" for outgoing mail). */
export function withinDailyBudget(maxCalls: number, now = new Date(), key = "llm"): boolean {
  const day = now.toISOString().slice(0, 10);
  const b = budgets.get(key);
  const current = b && b.day === day ? b : { day, calls: 0 };
  if (current.calls >= maxCalls) { budgets.set(key, current); return false; }
  current.calls += 1;
  budgets.set(key, current);
  return true;
}

export function resetGuards(): void { hits.clear(); budgets.clear(); }
