import { INTAKE_SYSTEM_PROMPT } from "./intake";

export type Provider = "gemini" | "anthropic";

export function pickProvider(env: Record<string, string | undefined>): Provider {
  return env.INTAKE_PROVIDER === "anthropic" ? "anthropic" : "gemini";
}

/** Pull the answer text out of each provider's response shape. Returns "" if missing. */
export function extractText(provider: Provider, data: unknown): string {
  if (provider === "anthropic") {
    const d = data as { content?: { type: string; text?: string }[] };
    return d.content?.find((c) => c.type === "text")?.text ?? "";
  }
  const d = data as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  return (d.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("");
}

/** Calls the chosen provider. Throws on network error or non-2xx; the route turns that into a fallback. */
export async function callLlm(provider: Provider, key: string, model: string, description: string): Promise<string> {
  const signal = AbortSignal.timeout(20_000);
  if (provider === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: 800, system: INTAKE_SYSTEM_PROMPT, messages: [{ role: "user", content: description }] }),
      signal,
    });
    if (!res.ok) throw new Error(`anthropic ${res.status}`);
    return extractText("anthropic", await res.json());
  }
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: INTAKE_SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: description }] }],
      generationConfig: { responseMimeType: "application/json", maxOutputTokens: 2000, temperature: 0 },
    }),
    signal,
  });
  if (!res.ok) throw new Error(`gemini ${res.status}`);
  return extractText("gemini", await res.json());
}
