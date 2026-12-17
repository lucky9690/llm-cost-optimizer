import type { LeadInput } from "./leadSchema";
import type { ReportPayload } from "./reports";

/** Reads SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, EMAIL_FROM. */
export type LeadEnv = Record<string, string | undefined>;
type Fetch = typeof fetch;

/** The project URL looks like https://<ref>.supabase.co : no password, no path. A postgres:// connection string is the wrong value. */
export const isValidSupabaseUrl = (url: string | undefined): boolean => /^https?:\/\/[A-Za-z0-9.-]+(:\d+)?\/?$/.test(url ?? "");

export const storageConfigured = (env: LeadEnv): boolean => isValidSupabaseUrl(env.SUPABASE_URL) && Boolean(env.SUPABASE_SERVICE_ROLE_KEY);

async function insert(f: Fetch, env: LeadEnv, table: string, row: Record<string, unknown>): Promise<void> {
  const key = env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  const headers: Record<string, string> = { apikey: key, "content-type": "application/json", Prefer: "return=minimal" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`; // legacy JWT-style keys only
  let res: Response;
  try {
    res = await f(`${env.SUPABASE_URL}/rest/v1/${table}`, { method: "POST", headers, body: JSON.stringify(row), signal: AbortSignal.timeout(10_000) });
  } catch {
    throw new Error(`database ${table} insert failed: could not reach the database (check SUPABASE_URL)`);
  }
  if (!res.ok) throw new Error(`database ${table} insert failed: ${res.status} ${(await res.text()).slice(0, 300)}`);
}

/** Report first (public, no personal data), then the lead (private) that points at it. */
export async function storeReportAndLead(f: Fetch, env: LeadEnv, input: LeadInput, id: string, payload: ReportPayload): Promise<void> {
  await insert(f, env, "reports", { id, payload });
  await insert(f, env, "leads", {
    email: input.email, company: input.company || null, role: input.role || null, spend_band: input.spendBand ?? null,
    interest: input.interest, wants_call: input.wantsCall, report_id: id,
  });
}

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function renderReportEmail(link: string, p: ReportPayload, interest: LeadInput["interest"]): { subject: string; html: string; text: string } {
  const t = p.totals;
  const alert = interest === "price_alert";
  const subject = alert ? "You're on the price-drop list" : `Your LLM cost report: save about ${usd(t.annualSavings)} a year`;
  const lead = alert
    ? "Your setup already looks efficient. We'll email you when prices change for your stack."
    : `Spend today ${usd(t.currentMonthly)}/mo, optimised ${usd(t.optimisedMonthly)}/mo, about ${usd(t.annualSavings)} saved per year.`;
  const text = `${lead}\n\nYour report: ${link}\n\nPrices checked ${p.pricesCheckedOn}. Estimates, not a quote.`;
  const html = `<p>${esc(lead)}</p><p><a href="${esc(link)}">Open your report</a></p><p style="color:#555;font-size:12px">Prices checked ${esc(p.pricesCheckedOn)}. Estimates, not a quote.</p>`;
  return { subject, html, text };
}

export async function sendEmail(f: Fetch, env: LeadEnv, to: string, msg: { subject: string; html: string; text: string }): Promise<boolean> {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) return false;
  const res = await f("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: env.EMAIL_FROM, to: [to], subject: msg.subject, html: msg.html, text: msg.text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) console.error("email failed:", res.status, (await res.text()).slice(0, 300));
  return res.ok;
}
