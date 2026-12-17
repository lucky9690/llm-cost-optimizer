import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getReport, shareHeadline, usd } from "@/lib/reportStore";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) return { title: "Report not found" };
  const title = shareHeadline(report);
  const description = `Spend today ${usd(report.totals.currentMonthly)}/mo, optimised ${usd(report.totals.optimisedMonthly)}/mo. Free LLM cost check.`;
  return {
    title,
    description,
    robots: { index: false, follow: true },
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

const LEVERS = [["downgrade", "Cheaper model"], ["caching", "Prompt caching"], ["batch", "Batch pricing"], ["routing", "Routing easy requests"], ["committed", "Committed capacity (20% off)"]] as const;

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) notFound();
  const { totals, lines } = report;
  const byLever = LEVERS.map(([k, label]) => ({ label, value: lines.reduce((s, l) => s + l.result.savingsByLever[k], 0) }));
  const max = Math.max(...byLever.map((l) => l.value), 1);

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-sm text-slate-600">Shared LLM cost report. Prices checked {report.pricesCheckedOn}. Estimates, not a quote.</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">{shareHeadline(report)}</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-slate-100 p-5"><p className="text-sm text-slate-600">Spend today</p><p className="text-3xl font-bold">{usd(totals.currentMonthly)}<span className="text-base font-normal">/mo</span></p></div>
        <div className="rounded-xl bg-slate-100 p-5"><p className="text-sm text-slate-600">Optimised spend</p><p className="text-3xl font-bold">{usd(totals.optimisedMonthly)}<span className="text-base font-normal">/mo</span></p></div>
        <div className="rounded-xl bg-emerald-100 p-5"><p className="text-sm text-emerald-900">Savings per year</p><p className="text-3xl font-bold text-emerald-900">{usd(totals.annualSavings)}</p></div>
      </div>

      <h2 className="mt-10 text-xl font-semibold">Where the savings come from</h2>
      <ul className="mt-3 space-y-2" aria-label="Savings by lever">
        {byLever.map((l) => (
          <li key={l.label} className="text-sm">
            <div className="flex justify-between"><span>{l.label}</span><span>{usd(l.value)}/mo</span></div>
            <div className="mt-1 h-3 rounded bg-slate-100"><div className="h-3 rounded bg-indigo-600" style={{ width: `${(l.value / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-xl font-semibold">Per workload line</h2>
      <div className="mt-3 space-y-4">
        {lines.map(({ line, result }, i) => (
          <article key={i} className="rounded-xl border border-slate-200 p-5">
            <h3 className="font-medium">{line.modelId} ({line.task}), {line.requestsPerMonth.toLocaleString("en-US")} requests/month</h3>
            <p className="mt-1 text-sm">{usd(result.currentMonthly)}/mo now → {usd(result.optimisedMonthly)}/mo.
              {result.recommendedModelId !== line.modelId ? ` Recommended: ${result.recommendedModelId}.` : " Stay on this model."}
              {result.routedToModelId ? ` Route about half of easy requests to ${result.routedToModelId}.` : ""}</p>
          </article>
        ))}
      </div>

      <div className="mt-12 rounded-xl border border-indigo-200 bg-indigo-50 p-6">
        <p className="font-semibold">Check your own LLM bill in two minutes. Free, no login.</p>
        <Link href="/" className="mt-3 inline-block rounded-md bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700">Run my own analysis</Link>
      </div>
    </main>
  );
}
