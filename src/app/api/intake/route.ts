import { NextResponse } from "next/server";
import { MAX_DESCRIPTION_CHARS, enforceInferred, validateIntake } from "@/lib/intake";
import { rateLimit, withinDailyBudget } from "@/lib/guards";
import { callLlm, pickProvider } from "@/lib/llm";

const MAX_DAILY_CALLS = Number(process.env.INTAKE_MAX_DAILY_CALLS ?? 300);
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
  const model = process.env.INTAKE_MODEL ?? (provider === "anthropic" ? "claude-haiku-5-5" : "gemini-4-hydrogen");
  if (!key) return fallback("AI intake is switched off right now. Please fill in the form manually.");
  if (!withinDailyBudget(MAX_DAILY_CALLS)) return fallback("AI intake has reached today's limit. Please use the manual form.");

  try {
    const result = validateIntake(await callLlm(provider, key, model, description));
    if (!result.ok) return fallback("We couldn't read the AI's answer reliably. Please fill in the form manually.");
    return NextResponse.json({ ok: true, lines: enforceInferred(description, result.lines) });
  } catch {
    return fallback("The AI service had a problem or timed out. Please fill in the form manually.");
  }
}
