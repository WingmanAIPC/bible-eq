"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import Markdown from "@/components/Markdown";
import { useLocal } from "@/lib/store";
import { useAIStream } from "@/lib/useStream";

type Turn = { role: "user" | "assistant"; content: string };

const STARTERS = [
  { group: "Learn", items: ["I know nothing about the Bible. Where do I start, and how is it organized?", "Who is Jesus, really—and why does it matter?", "What is the gospel, in plain words?"] },
  { group: "Life", items: ["How do I deal with anger toward someone who hurt me?", "What does the Bible say about being a good man?", "How do I build discipline when I keep failing?"] },
  { group: "Honest", items: ["Here's a decision I'm making—tell me honestly if it lines up with Scripture:", "Why does God allow suffering?", "How do I actually pray? I feel awkward."] },
];

export default function AskPage() {
  return (
    <Suspense>
      <Ask />
    </Suspense>
  );
}

function Ask() {
  const params = useSearchParams();
  const [history, setHistory] = useLocal<Turn[]>("beq.chat", []);
  const [input, setInput] = useState("");
  const { text, loading, run, stop } = useAIStream();
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const q = params.get("q");
    if (q) setInput(q);
  }, [params]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [text, history.length]);

  const send = (content: string) => {
    const q = content.trim();
    if (!q || loading) return;
    const next: Turn[] = [...history, { role: "user", content: q }];
    setHistory(next);
    setInput("");
    run({ kind: "chat", messages: next }, (full) => {
      if (full.trim() && !full.includes("⚠️")) setHistory([...next, { role: "assistant", content: full }]);
    });
  };

  const pending = loading || (text && history[history.length - 1]?.role === "user");

  return (
    <div className="mx-auto flex max-w-3xl flex-col">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold">Ask</h1>
          <p className="mt-1 text-muted">
            About the Bible, about God, or about your life. Answers come from Scripture—and will be honest with you.
          </p>
        </div>
        {history.length > 0 && (
          <button
            onClick={() => {
              stop();
              setHistory([]);
            }}
            className="shrink-0 rounded-full border border-line px-3 py-1.5 text-sm hover:border-gold"
          >
            New conversation
          </button>
        )}
      </div>

      {history.length === 0 && !pending && (
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {STARTERS.map((g) => (
            <div key={g.group}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-gold">{g.group}</p>
              <div className="space-y-2">
                {g.items.map((s) => (
                  <button
                    key={s}
                    onClick={() => (s.endsWith(":") ? (setInput(s + " "), inputRef.current?.focus()) : send(s))}
                    className="w-full rounded-xl border border-line bg-card p-3 text-left text-sm hover:border-gold"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 space-y-5">
        {history.map((t, i) => (
          <Bubble key={i} turn={t} />
        ))}
        {pending && (
          <div className="rounded-2xl border border-line bg-card p-5">
            {text ? (
              <Markdown text={text} streaming={loading} />
            ) : (
              <p className="flex items-center gap-2 text-sm text-muted">
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-gold" /> Searching the Scriptures…
              </p>
            )}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="sticky bottom-4 mt-6 rounded-2xl border border-line bg-card p-2 shadow-lg"
      >
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={2}
          placeholder="Ask a question or describe what you're going through…"
          className="w-full resize-none bg-transparent px-3 py-2 outline-none"
        />
        <div className="flex items-center justify-between px-2 pb-1">
          <span className="text-xs text-muted">Not a substitute for a pastor, counselor, or doctor. In crisis? Call or text 988.</span>
          {loading ? (
            <button type="button" onClick={stop} className="rounded-lg border border-line px-3 py-1.5 text-sm">
              Stop
            </button>
          ) : (
            <button className="rounded-lg bg-gold px-4 py-1.5 text-sm text-paper disabled:opacity-40" disabled={!input.trim()}>
              Ask
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function Bubble({ turn }: { turn: Turn }) {
  if (turn.role === "user") {
    return (
      <div className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl bg-gold-soft px-4 py-3">{turn.content}</div>
    );
  }
  return (
    <div className="rounded-2xl border border-line bg-card p-5">
      <Markdown text={turn.content} />
    </div>
  );
}
