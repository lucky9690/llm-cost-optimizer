import { NextResponse } from "next/server";
import { rateLimit, withinDailyBudget } from "@/lib/guards";
import { leadInputSchema } from "@/lib/leadSchema";
import { renderReportEmail, sendEmail, storageConfigured, storeReportAndLead } from "@/lib/leads";
import { buildReportPayload, newReportId } from "@/lib/reports";

export const runtime = "nodejs";
const MAX_DAILY_EMAILS = Number(process.env.MAX_DAILY_EMAILS ?? 80); // stays under Resend's free daily limit
const fail = (message: string, status = 400) => NextResponse.json({ ok: false, message }, { status });

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`lead:${ip}`, 3)) return fail("Too many requests. Please try again in a minute.", 429);

  let body: unknown;
  try { body = await req.json(); } catch { return fail("Invalid request."); }
  const parsed = leadInputSchema.safeParse(body);
  if (!parsed.success) return fail("Please check your email address and numbers.");
  const input = parsed.data;

  // Honeypot: pretend success so bots learn nothing, and store nothing.
  if (input.website) return NextResponse.json({ ok: true, id: "x", url: "/", emailed: false });

  const env = process.env;
  if (!storageConfigured(env)) {
    console.error("lead storage not configured: SUPABASE_URL must be the https://<project>.supabase.co project URL, and SUPABASE_SERVICE_ROLE_KEY must be set");
    return fail("Saving reports is not available right now. Your results above are still correct.", 503);
  }

  const id = newReportId();
  const payload = buildReportPayload(input.lines);
  try {
    await storeReportAndLead(fetch, env, input, id, payload);
  } catch (e) {
    console.error("lead storage failed:", e instanceof Error ? e.message : e);
    return fail("We couldn't save your report. Please try again later.", 502);
  }

  const url = `${new URL(req.url).origin}/r/${id}`;
  let emailed = false;
  if (withinDailyBudget(MAX_DAILY_EMAILS, new Date(), "email")) {
    try { emailed = await sendEmail(fetch, env, input.email, renderReportEmail(url, payload, input.interest)); } catch { emailed = false; }
  }
  return NextResponse.json({ ok: true, id, url, emailed });
}
