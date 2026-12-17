"use client";

import { useState } from "react";
import { SPEND_BANDS } from "@/lib/leadSchema";
import type { WorkloadLine } from "@/lib/types";

const field = "mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-2 focus:outline-indigo-600";

export default function SaveReport({ lines, monthlySavings }: { lines: WorkloadLine[]; monthlySavings: number }) {
  const efficient = monthlySavings < 50;
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [wantsCall, setWantsCall] = useState(false);
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);

  const submit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email, company: company || undefined, role: role || undefined, spendBand: spendBand || undefined,
          interest: efficient ? "price_alert" : "report", wantsCall, website, lines,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setLink(data.url);
        setMessage(data.emailed ? "Done. Check your inbox for the link." : "Saved. We couldn't send the email, but your link is below.");
      } else {
        setMessage(data.message ?? "Something went wrong. Please try again.");
      }
    } catch {
      setMessage("Couldn't reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="save-heading" className="mt-12 rounded-xl border border-slate-200 p-5">
      <h3 id="save-heading" className="text-xl font-semibold">{efficient ? "Tell me when prices drop for my stack" : "Save this report"}</h3>
      <p className="mt-1 text-sm text-slate-600">
        {efficient ? "We'll email you if prices change in a way that matters for your setup." : "We'll email you a private link to this report that you can share. Your email and company are never shown on the shared page."}
      </p>
      <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm sm:col-span-2">Email (required)
          <input className={field} type="email" required maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="text-sm">Company (optional)
          <input className={field} maxLength={100} autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} />
        </label>
        <label className="text-sm">Your role (optional)
          <input className={field} maxLength={100} autoComplete="organization-title" value={role} onChange={(e) => setRole(e.target.value)} />
        </label>
        <label className="text-sm sm:col-span-2">Monthly LLM spend (optional)
          <select className={field} value={spendBand} onChange={(e) => setSpendBand(e.target.value)}>
            <option value="">Prefer not to say</option>
            {SPEND_BANDS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </label>
        {monthlySavings > 1000 && (
          <label className="flex items-start gap-2 text-sm sm:col-span-2">
            <input type="checkbox" className="mt-1" checked={wantsCall} onChange={(e) => setWantsCall(e.target.checked)} />
            <span>I&apos;d like a short call with Meterline about capturing more of these savings.</span>
          </label>
        )}
        {/* Honeypot: hidden from people and screen readers. */}
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={busy} className="rounded-md bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {busy ? "Saving…" : efficient ? "Notify me" : "Email me this report"}
          </button>
        </div>
      </form>
      <p role="status" className="mt-3 text-sm">{message}</p>
      {link && <p className="mt-1 text-sm"><a className="text-indigo-700 underline" href={link}>Open your report</a></p>}
    </section>
  );
}
