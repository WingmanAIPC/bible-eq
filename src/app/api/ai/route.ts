import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT, seekPrompt, studyPrompt, type StudyMode } from "@/lib/companion";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300; // long study notes can take a while to stream

const MODES: StudyMode[] = ["explain", "context", "crossrefs", "apply", "reflect", "book"];

type ChatTurn = { role: "user" | "assistant"; content: string };

type Body =
  | { kind: "study"; mode: StudyMode; reference: string; passage?: string }
  | { kind: "chat"; messages: ChatTurn[]; context?: string }
  | { kind: "seek"; text: string };

const KEY_HELP =
  "⚠️ **AI features need an API key.** Add `OPENROUTER_API_KEY=...` to `.env.local` (or to your Vercel project's Environment Variables), then restart.";

function buildMessages(body: Body): ChatTurn[] | string {
  if (body.kind === "seek") {
    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (!text) return "Write something first.";
    return [{ role: "user", content: seekPrompt(text.slice(0, 4000)) }];
  }
  if (body.kind === "study") {
    if (!MODES.includes(body.mode) || !body.reference) return "Missing study mode or reference.";
    return [{ role: "user", content: studyPrompt(body.mode, body.reference, (body.passage ?? "").slice(0, 20000)) }];
  }
  const turns = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-24);
  while (turns.length && turns[0].role !== "user") turns.shift(); // must start with the user
  if (!turns.length || turns[turns.length - 1].role !== "user") return "Send a question to ask.";
  if (body.context) {
    turns[0] = { role: "user", content: `(I'm currently reading ${body.context}.)\n\n${turns[0].content}` };
  }
  return turns.map((t) => ({ role: t.role, content: t.content.slice(0, 8000) }));
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return new Response("Invalid request.", { status: 400 });
  }
  const messages = buildMessages(body);
  if (typeof messages === "string") return new Response(messages, { status: 400 });

  // OpenRouter if its key is set; otherwise a direct Anthropic key.
  const source = process.env.OPENROUTER_API_KEY
    ? streamOpenRouter(messages, req.signal)
    : process.env.ANTHROPIC_API_KEY
      ? streamAnthropic(messages, req.signal)
      : null;
  if (!source) return new Response(KEY_HELP, { headers: { "Content-Type": "text/plain; charset=utf-8" } });

  const encoder = new TextEncoder();
  const out = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of source) controller.enqueue(encoder.encode(chunk));
      } catch (err) {
        if (!req.signal.aborted) controller.enqueue(encoder.encode(`\n\n${friendlyError(err)}`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(out, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

// ---------- OpenRouter (OpenAI-style streaming chat completions) ----------

class ProviderError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function* streamOpenRouter(messages: ChatTurn[], signal: AbortSignal): AsyncGenerator<string> {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "X-Title": "Bible EQ",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "anthropic/claude-opus-5.5",
      stream: true,
      max_tokens: 16000,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
    }),
  });
  if (!res.ok || !res.body) {
    let msg = res.statusText;
    try {
      msg = ((await res.json()) as { error?: { message?: string } }).error?.message ?? msg;
    } catch {}
    throw new ProviderError(res.status, msg);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let nl;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line.startsWith("data:")) continue; // skips ": OPENROUTER PROCESSING" keep-alives
      const data = line.slice(5).trim();
      if (data === "[DONE]") return;
      let evt: {
        error?: { message?: string; code?: number };
        choices?: { delta?: { content?: string }; finish_reason?: string | null }[];
      };
      try {
        evt = JSON.parse(data);
      } catch {
        continue;
      }
      if (evt.error) throw new ProviderError(evt.error.code ?? 500, evt.error.message ?? "stream error");
      const choice = evt.choices?.[0];
      if (choice?.delta?.content) yield choice.delta.content;
      if (choice?.finish_reason === "content_filter" || choice?.finish_reason === "refusal") {
        yield "\n\n_I wasn't able to answer that one. Try rephrasing the question._";
      }
    }
  }
}

// ---------- Direct Anthropic API ----------

async function* streamAnthropic(messages: ChatTurn[], signal: AbortSignal): AsyncGenerator<string> {
  const client = new Anthropic();
  const stream = client.beta.messages.stream(
    {
      model: "claude-opus-5-5",
      max_tokens: 64000,
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages,
      output_config: { effort: "medium" },
      // If a safety classifier declines on this model, retry automatically on a suitable fallback.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    },
    { signal },
  );
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") yield event.delta.text;
  }
  const final = await stream.finalMessage();
  if (final.stop_reason === "refusal") yield "\n\n_I wasn't able to answer that one. Try rephrasing the question._";
}

function friendlyError(err: unknown): string {
  const status =
    err instanceof ProviderError ? err.status : err instanceof Anthropic.APIError ? (err.status ?? 0) : 0;
  if (status === 401 || err instanceof Anthropic.AuthenticationError) return `${KEY_HELP}\n\n(The key was rejected—double-check it.)`;
  if (status === 402) return "⚠️ Your OpenRouter account is out of credits. Add credits at openrouter.ai/settings/credits.";
  if (status === 429) return "⚠️ Too many requests right now—wait a moment and try again.";
  if (err instanceof Anthropic.APIConnectionError || (err instanceof TypeError && /fetch/i.test(err.message))) {
    return "⚠️ Couldn't reach the AI service. Check your internet connection.";
  }
  if (status) return `⚠️ The AI service returned an error (${status}). Try again.`;
  return "⚠️ Something went wrong. Try again.";
}
