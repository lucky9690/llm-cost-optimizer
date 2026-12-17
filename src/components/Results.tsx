import { CATALOG } from "@/lib/catalog";
import { analyseWorkload, rankOptions } from "@/lib/engine";
import { zeroLeverHint } from "@/lib/hints";
import SaveReport from "./SaveReport";
import type { Lever, WorkloadLine } from "@/lib/types";

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
const LEVER_LABEL: Record<Lever, string> = {
  downgrade: "Cheaper model", caching: "Prompt caching", batch: "Batch pricing", routing: "Routing easy requests", committed: "Committed capacity (20% off)",
};

function reason(current: string, recommended: string, routed: string | null, quality: string, task: string): string {
  if (recommended !== current) return `Switch to ${recommended}: it meets your "${quality}" bar for ${task} at a lower price.`;
  if (routed) return `Stay on ${current}, and route about half of easy requests to ${routed}.`;
  return `Stay on ${current}: no cheaper model meets your "${quality}" bar for ${task}.`;
}

export default function Results({ lines }: { lines: WorkloadLine[] }) {
  const a = analyseWorkload(CATALOG, lines);
  const max = Math.max(...Object.values(a.byLever), 1);
  const efficient = a.monthlySavings < 50;

  return (
    <section aria-labelledby="results-heading" className="mt-12">
      <h2 id="results-heading" className="text-2xl font-semibold">Your results</h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-slate-100 p-5"><p className="text-sm text-slate-600">Spend today</p><p className="text-3xl font-bold">{usd(a.currentMonthly)}<span className="text-base font-normal">/mo</span></p></div>
        <div className="rounded-xl bg-slate-100 p-5"><p className="text-sm text-slate-600">Optimised spend</p><p className="text-3xl font-bold">{usd(a.optimisedMonthly)}<span className="text-base font-normal">/mo</span></p></div>
        <div className="rounded-xl bg-emerald-100 p-5"><p className="text-sm text-emerald-900">Savings per year</p><p className="text-3xl font-bold text-emerald-900">{usd(a.annualSavings)}</p></div>
      </div>

      {efficient ? (
        <p className="mt-4 rounded-lg border border-slate-300 p-4 text-sm">
          Your setup is already efficient: we found under $50/month of savings, and we won&apos;t invent more. Price-drop alerts for your stack are coming soon.
        </p>
      ) : a.monthlySavings > 1000 ? (
        <p className="mt-4 rounded-lg border border-indigo-300 bg-indigo-50 p-4 text-sm">
          You could save about {usd(a.monthlySavings)}/month. Meterline&apos;s committed capacity and routing gateway can help capture more of it. Booking a call is coming soon.
        </p>
      ) : null}

      <h3 className="mt-10 text-xl font-semibold">Where the savings come from</h3>
      <ul className="mt-3 space-y-2" aria-label="Savings by lever">
        {(Object.keys(a.byLever) as Lever[]).map((k) => (
          <li key={k} className="text-sm">
            <div className="flex justify-between"><span>{LEVER_LABEL[k]}</span><span>{usd(a.byLever[k])}/mo</span></div>
            {a.byLever[k] < 0.5 && <p className="text-xs text-slate-600">{zeroLeverHint(k, a.lines, CATALOG)}</p>}
            <div className="mt-1 h-3 rounded bg-slate-100"><div className="h-3 rounded bg-indigo-600" style={{ width: `${(a.byLever[k] / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-slate-500">Levers are applied in order (model, caching, batch, routing, committed) so nothing is counted twice.</p>

      <h3 className="mt-10 text-xl font-semibold">Per-line breakdown</h3>
      <div className="mt-3 space-y-6">
        {a.lines.map(({ line, result }, i) => (
          <article key={i} className="rounded-xl border border-slate-200 p-5">
            <h4 className="font-medium">Line {i + 1}: {line.modelId} ({line.task})</h4>
            <p className="mt-1 text-sm">{usd(result.currentMonthly)}/mo now → {usd(result.optimisedMonthly)}/mo. Saves {usd(result.currentMonthly - result.optimisedMonthly)}/mo.</p>
            <p className="mt-1 text-sm text-slate-600">{reason(line.modelId, result.recommendedModelId, result.routedToModelId, line.quality, line.task)}</p>
            <p className="mt-3 text-sm font-medium">Your current model: {line.modelId}, {usd(result.currentMonthly)}/mo as billed today.</p>
            <div className="mt-1 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Top options for line {i + 1}</caption>
                <thead><tr><th className="py-1 pr-3">Option</th><th className="pr-3">Provider</th><th className="pr-3">Est. monthly (with caching + batch)</th><th>Price in / out per 1M</th></tr></thead>
                <tbody>
                  {rankOptions(CATALOG, line).map(({ model, monthly }) => (
                    <tr key={model.id} className="border-t border-slate-100">
                      <td className="py-1 pr-3">{model.id}</td><td className="pr-3">{model.provider}</td><td className="pr-3">{usd(monthly)}</td><td>${model.inputPerM} / ${model.outputPerM}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </div>
      <SaveReport lines={lines} monthlySavings={a.monthlySavings} />
    </section>
  );
}
