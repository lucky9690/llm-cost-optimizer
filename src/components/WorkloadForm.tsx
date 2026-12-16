"use client";

import { useEffect, useState } from "react";
import { CATALOG } from "@/lib/catalog";
import { MAX_DESCRIPTION_CHARS } from "@/lib/intake";
import { QUALITIES, TASKS, workloadSchema } from "@/lib/schema";
import { STORAGE_KEY, clearGuess, newLine, parseStored, splitIntake } from "@/lib/workload";
import Results from "./Results";
import type { WorkloadLine } from "@/lib/types";

const TASK_LABEL: Record<(typeof TASKS)[number], string> = {
  chat: "Chat", classification: "Classification / extraction", summarisation: "Summarisation",
  code: "Code generation", rag: "RAG / Q&A", agentic: "Agentic / multi-step",
};
const QUALITY_LABEL: Record<(typeof QUALITIES)[number], string> = {
  frontier: "Must stay frontier", good_enough: "Good enough is fine", cheapest: "Cheapest that works",
};
const providers = Array.from(new Set(CATALOG.map((m) => m.provider)));
const input = "mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-2 focus:outline-indigo-600";

export default function WorkloadForm() {
  const [lines, setLines] = useState<WorkloadLine[]>([newLine()]);
  const [inferred, setInferred] = useState<string[][]>([[]]);
  const [loaded, setLoaded] = useState(false);
  const [results, setResults] = useState<WorkloadLine[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  useEffect(() => {
    let raw: string | null = null;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch { /* storage blocked */ }
    const saved = parseStored(raw);
    setLines(saved);
    setInferred(saved.map(() => []));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)); } catch { /* ignore */ }
  }, [lines, loaded]);

  const calculate = () => {
    const parsed = workloadSchema.safeParse(lines);
    if (!parsed.success) { setError("Please check your numbers: some values are out of range."); setResults(null); return; }
    setError(null);
    setResults(parsed.data);
  };

  const askAi = async () => {
    setAiBusy(true);
    setAiMessage(null);
    try {
      const res = await fetch("/api/intake", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ description }) });
      const data = await res.json();
      if (data.ok && Array.isArray(data.lines)) {
        const split = splitIntake(data.lines);
        setLines(split.lines);
        setInferred(split.inferred);
        setResults(null);
        setAiMessage("Done. Please review the form below. Values marked “AI guess” were estimated, so check them.");
      } else {
        setAiMessage(data.message ?? "AI intake isn't available right now. Please fill in the form manually.");
      }
    } catch {
      setAiMessage("Couldn't reach the AI service. Please fill in the form manually.");
    } finally {
      setAiBusy(false);
    }
  };

  const update = (i: number, patch: Partial<WorkloadLine>) => {
    setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
    setInferred((inf) => clearGuess(inf, i, Object.keys(patch)));
  };
  const remove = (i: number) => {
    setLines((ls) => ls.filter((_, idx) => idx !== i));
    setInferred((inf) => inf.filter((_, idx) => idx !== i));
  };
  const add = () => { setLines((ls) => [...ls, newLine()]); setInferred((inf) => [...inf, []]); };

  const num = (v: string) => (v === "" ? 0 : Math.max(0, Number(v) || 0));
  const pct = (v: string) => Math.min(1, num(v) / 100);
  const Guess = ({ i, field }: { i: number; field: keyof WorkloadLine }) =>
    inferred[i]?.includes(field) ? <span className="ml-2 inline-block whitespace-nowrap rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-900">AI guess</span> : null;

  return (
    <section aria-labelledby="workload-heading" className="mt-10">
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-5">
        <label htmlFor="describe" className="font-medium">Describe your workload in plain English</label>
        <p className="mt-1 text-sm text-slate-600">Example: “We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.” Don&apos;t paste secrets or customer data.</p>
        <textarea id="describe" className={`${input} min-h-24`} maxLength={MAX_DESCRIPTION_CHARS} value={description} onChange={(e) => setDescription(e.target.value)} />
        <div className="mt-2 flex items-center gap-3">
          <button type="button" disabled={aiBusy || description.trim() === ""} onClick={askAi} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
            {aiBusy ? "Reading your description…" : "Fill the form for me"}
          </button>
          <span className="text-xs text-slate-500">{description.length}/{MAX_DESCRIPTION_CHARS}</span>
        </div>
        <p role="status" className="mt-2 text-sm">{aiMessage}</p>
      </div>

      <h2 id="workload-heading" className="mt-10 text-2xl font-semibold">Your LLM workload</h2>
      <div className="mt-4 space-y-6">
        {lines.map((l, i) => (
          <fieldset key={i} className="rounded-xl border border-slate-200 p-5">
            <legend className="px-2 text-sm font-medium">Workload line {i + 1}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm">Current model<Guess i={i} field="modelId" />
                <select className={input} value={l.modelId} onChange={(e) => update(i, { modelId: e.target.value })}>
                  {providers.map((p) => (
                    <optgroup key={p} label={p}>
                      {CATALOG.filter((m) => m.provider === p).map((m) => <option key={m.id} value={m.id}>{m.id}</option>)}
                    </optgroup>
                  ))}
                </select>
              </label>
              <label className="text-sm">Task type<Guess i={i} field="task" />
                <select className={input} value={l.task} onChange={(e) => update(i, { task: e.target.value as WorkloadLine["task"] })}>
                  {TASKS.map((t) => <option key={t} value={t}>{TASK_LABEL[t]}</option>)}
                </select>
              </label>
              <label className="text-sm">Requests per month<Guess i={i} field="requestsPerMonth" />
                <input className={input} type="number" min={0} value={l.requestsPerMonth} onChange={(e) => update(i, { requestsPerMonth: Math.floor(num(e.target.value)) })} />
              </label>
              <label className="text-sm">Quality requirement<Guess i={i} field="quality" />
                <select className={input} value={l.quality} onChange={(e) => update(i, { quality: e.target.value as WorkloadLine["quality"] })}>
                  {QUALITIES.map((q) => <option key={q} value={q}>{QUALITY_LABEL[q]}</option>)}
                </select>
              </label>
              <label className="text-sm">Avg input tokens per request<Guess i={i} field="inputTokens" />
                <input className={input} type="number" min={0} value={l.inputTokens} onChange={(e) => update(i, { inputTokens: num(e.target.value) })} />
              </label>
              <label className="text-sm">Avg output tokens per request<Guess i={i} field="outputTokens" />
                <input className={input} type="number" min={0} value={l.outputTokens} onChange={(e) => update(i, { outputTokens: num(e.target.value) })} />
              </label>
              <label className="text-sm">Repeated prefix (% of input, e.g. system prompt)<Guess i={i} field="cachedPrefixShare" />
                <input className={input} type="number" min={0} max={100} value={Math.round(l.cachedPrefixShare * 100)} onChange={(e) => update(i, { cachedPrefixShare: pct(e.target.value) })} />
              </label>
              <label className="text-sm">Requests that can wait 24h (%)<Guess i={i} field="batchableShare" />
                <input className={input} type="number" min={0} max={100} value={Math.round(l.batchableShare * 100)} onChange={(e) => update(i, { batchableShare: pct(e.target.value) })} />
              </label>
            </div>
            {lines.length > 1 && (
              <button type="button" className="mt-4 text-sm text-red-700 underline" onClick={() => remove(i)}>Remove line {i + 1}</button>
            )}
          </fieldset>
        ))}
      </div>
      {lines.length < 10 && (
        <button type="button" className="mt-4 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50" onClick={add}>+ Add another line</button>
      )}
      <div className="mt-8">
        <button type="button" className="rounded-md bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 focus:outline-2 focus:outline-offset-2 focus:outline-indigo-600" onClick={calculate}>
          Calculate my savings
        </button>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      </div>
      {results && <Results lines={results} />}
    </section>
  );
}
