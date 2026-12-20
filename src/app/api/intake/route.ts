import { NextResponse } from "next/server";
import { MAX_DESCRIPTION_CHARS, enforceInferred, validateIntake } from "@/lib/intake";
import { rateLimit, withinDailyBudget } from "@/lib/guards";
import { LlmError, callWithFallback, pickProvider, userMessageFor } from "@/lib/llm";

const MAX_DAILY_CALLS = Number(process.env.INTAKE_MAX_DAILY_CALLS ?? 150);
export const maxDuration = 30;
const fallback = (message: string, status = 200) => NextResponse.json({ ok: false, fallback: true, message }, { status });

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(ip)) return fallback("Too many requests. Please use the manual form for now.", 429);

  let description = "";
  try { description = String((await req.json()).description ?? "").trim(); } catch { /* handled below */ }
  if (!description) return fallback("Please describe your workload first.", 400);
  if (description.length > MAX_DESCRIPTION_CHARS) return fallback(`Please keep it under ${MAX_DESCRIPTION_CHARS} characters, or use the manual form.`, 400);

  const provider = pickProvider(process.env);
  const key = provider === "anthropic" ? process.env.ANTHROPIC_API_KEY : process.env.GEMINI_API_KEY;
  const primary = process.env.INTAKE_MODEL || (provider === "anthropic" ? "claude-haiku-5-5" : "gemini-4-hydrogen");
  const models = provider === "gemini" && primary !== "gemini-3.5-flash-lite" ? [primary, "gemini-3.5-flash-lite"] : [primary];
  if (!key) return fallback("AI intake is switched off right now. Please fill in the form manually.");
  if (!withinDailyBudget(MAX_DAILY_CALLS)) return fallback("AI intake has reached today's limit. Please use the manual form.");

  try {
    const result = validateIntake(await callWithFallback(provider, key, models, description));
    if (!result.ok) return fallback("We couldn't read the AI's answer reliably. Please fill in the form manually.");
    return NextResponse.json({ ok: true, lines: enforceInferred(description, result.lines) });
  } catch (e) {
    const status = e instanceof LlmError ? e.status : 0;
    console.error(`intake failed: ${e instanceof LlmError ? e.message : "unexpected error"}`);
    return fallback(userMessageFor(status));
  }
}
