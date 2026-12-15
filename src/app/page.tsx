import WorkloadForm from "@/components/WorkloadForm";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight">Find out how much your LLM bill could shrink</h1>
      <p className="mt-4 text-lg text-slate-600">
        Describe your workload. Get an instant, source-backed cost breakdown. No login.
      </p>
      <WorkloadForm />
    </main>
  );
}
