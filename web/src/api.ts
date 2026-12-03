// Browser-side calls to the Netlify Function. No API key here: the function holds it.
export type ChatMessage = { role: "user" | "assistant"; content: string };
export type PlanExpert = { name: string; why: string; task: string };
export type Plan = { summary: string; experts: PlanExpert[] };

const ENDPOINT = "/api/chat";

async function errorText(res: Response): Promise<string> {
  try {
    const body = await res.json();
    return body.error ?? `HTTP ${res.status}`;
  } catch {
    return `HTTP ${res.status}`;
  }
}

/** Streams a text answer, calling onText with the full text so far. Returns the final text. */
export async function streamChat(body: object, onText: (text: string) => void, signal?: AbortSignal): Promise<string> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok || !res.body) throw new Error(await errorText(res));
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    onText(text);
  }
  text += decoder.decode();
  onText(text);
  return text;
}

export async function getPlan(question: string, signal?: AbortSignal): Promise<Plan> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ mode: "plan", question }),
    signal,
  });
  if (!res.ok) throw new Error(await errorText(res));
  return res.json();
}
