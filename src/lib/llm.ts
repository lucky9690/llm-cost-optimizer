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

/** status 0 means a network error or timeout. The message never contains keys or URLs. */
export class LlmError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Busy, rate-limited or temporarily broken: worth trying one more model. */
export const isRetryable = (status: number): boolean => [0, 429, 500, 502, 503, 504].includes(status);

export function userMessageFor(status: number): string {
  if (status === 429) return "The AI service is busy right now (free-tier limit). Please try again in a minute, or fill in the form manually.";
  if (status === 0) return "The AI service took too long to answer. Please try again, or fill in the form manually.";
  return "The AI service had a problem. Please fill in the form manually.";
}

/** Calls the chosen provider once. Throws LlmError; the route turns that into a friendly fallback. */
export async function callLlm(provider: Provider, key: string, model: string, description: string, fetchImpl: typeof fetch = fetch): Promise<string> {
  try {
    return await callOnce(provider, key, model, description, fetchImpl);
  } catch (e) {
    if (e instanceof LlmError) throw e;
    throw new LlmError(0, `${provider} request failed (network or timeout)`);
  }
}

/** Tries each model in order (at most two), moving on only for busy or temporary errors. */
export async function callWithFallback(provider: Provider, key: string, models: string[], description: string, fetchImpl: typeof fetch = fetch): Promise<string> {
  let last: LlmError | null = null;
  for (const model of models.slice(0, 2)) {
    try {
      return await callLlm(provider, key, model, description, fetchImpl);
    } catch (e) {
      last = e as LlmError;
      if (!isRetryable(last.status)) throw last;
    }
  }
  throw last ?? new LlmError(0, "no model configured");
}

async function callOnce(provider: Provider, key: string, model: string, description: string, fetchImpl: typeof fetch): Promise<string> {
  const signal = AbortSignal.timeout(12_000);
  if (provider === "anthropic") {
    const res = await fetchImpl("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: 800, system: INTAKE_SYSTEM_PROMPT, messages: [{ role: "user", content: description }] }),
      signal,
    });
    if (!res.ok) throw new LlmError(res.status, `anthropic ${res.status}`);
    return extractText("anthropic", await res.json());
  }
  const res = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: INTAKE_SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: description }] }],
      generationConfig: { responseMimeType: "application/json", maxOutputTokens: 1500, temperature: 0 },
    }),
    signal,
  });
  if (!res.ok) throw new LlmError(res.status, `gemini ${res.status}`);
  return extractText("gemini", await res.json());
}
