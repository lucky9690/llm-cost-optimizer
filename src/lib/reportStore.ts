import { isValidSupabaseUrl } from "./leads";
import type { ReportPayload } from "./reports";

/** Ids are random base64url strings. Anything else is rejected before it reaches the database query. */
export const isValidReportId = (id: string): boolean => /^[A-Za-z0-9_-]{8,24}$/.test(id);

export function usd(n: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

/** One honest headline used for the page title, link preview and share image. */
export function shareHeadline(p: ReportPayload): string {
  const t = p.totals;
  if (t.monthlySavings < 50) return "This LLM setup is already efficient";
  return `Save about ${usd(t.annualSavings)} a year on LLM costs`;
}

export async function getReport(id: string, env: Record<string, string | undefined> = process.env, f: typeof fetch = fetch): Promise<ReportPayload | null> {
  if (!isValidReportId(id) || !isValidSupabaseUrl(env.SUPABASE_URL) || !env.SUPABASE_SERVICE_ROLE_KEY) return null;
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  const headers: Record<string, string> = { apikey: key };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  try {
    const res = await f(`${env.SUPABASE_URL}/rest/v1/reports?id=eq.${encodeURIComponent(id)}&select=payload&limit=1`, { headers, cache: "no-store", signal: AbortSignal.timeout(8_000) });
    if (!res.ok) return null;
    const rows = (await res.json()) as { payload?: ReportPayload }[];
    return rows[0]?.payload ?? null;
  } catch {
    return null;
  }
}
