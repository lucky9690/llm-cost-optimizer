import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-24">
      <h1 className="text-3xl font-bold">Report not found</h1>
      <p className="mt-3 text-slate-700">This link may be wrong or the report may no longer exist.</p>
      <Link href="/" className="mt-6 inline-block text-indigo-700 underline">Run a new analysis</Link>
    </main>
  );
}
