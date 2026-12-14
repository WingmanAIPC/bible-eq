"use client";

import { ArrowUp, RotateCcw, Square } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import Glory from "@/components/Glory";
import Markdown from "@/components/Markdown";
import { useLocal } from "@/lib/store";
import { useAIStream } from "@/lib/useStream";

type Turn = { role: "user" | "assistant"; content: string };

const STARTERS = [
  "I know nothing. Where do I start?",
  "Who is Jesus, really?",
  "How do I actually pray?",
  "How do I become a disciplined man?",
  "Why does God allow suffering?",
  "Tell me honestly if I'm wrong about…",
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
  const empty = history.length === 0 && !pending;

  return (
    <div className="mx-auto flex max-w-2xl flex-col">
      {empty ? (
        <div className="flex flex-col items-center pt-4 text-center">
          <Glory className="h-56 w-full max-w-md" scenes={["lamp"]} rows={30} strength={0.9} />
          <h1 className="-mt-4 font-display text-6xl sm:text-7xl">
            Ask <i className="text-muted">anything</i>
          </h1>
          <div className="mt-10 flex flex-wrap justify-center gap-2">
            {STARTERS.map((s) => (
              <button
                key={s}
                onClick={() => (s.endsWith("…") ? (setInput(s.slice(0, -1) + " "), inputRef.current?.focus()) : send(s))}
                className="rounded-full border border-line px-4 py-2 font-serif text-lg text-ink/80 transition hover:border-line-strong hover:text-ink"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex justify-end pt-6">
          <button
            onClick={() => {
              stop();
              setHistory([]);
            }}
            title="New conversation"
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition hover:text-ink"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      )}

      <div className="mt-6 space-y-10">
        {history.map((t, i) =>
          t.role === "user" ? (
            <p key={i} className="ml-auto max-w-[85%] whitespace-pre-wrap text-right font-display text-3xl italic leading-tight text-ink/90">
              {t.content}
            </p>
          ) : (
            <div key={i} className="border-l border-line pl-5">
              <Markdown text={t.content} />
            </div>
          ),
        )}
        {pending && (
          <div className="border-l border-gold/40 pl-5">
            {text ? (
              <Markdown text={text} streaming={loading} />
            ) : (
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold/60" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-gradient-to-br from-gold to-ember" />
              </span>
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
        className="glass sticky bottom-5 mt-10 flex items-end gap-2 rounded-[1.75rem] p-2 pl-5 shadow-2xl shadow-black/60"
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
          rows={1}
          placeholder="What's on your heart?"
          className="max-h-40 min-h-11 flex-1 resize-none bg-transparent py-2.5 font-serif text-xl outline-none placeholder:text-faint"
        />
        {loading ? (
          <button type="button" onClick={stop} aria-label="Stop" className="grid h-11 w-11 place-items-center rounded-full border border-line text-ink">
            <Square size={14} fill="currentColor" />
          </button>
        ) : (
          <button
            aria-label="Send"
            disabled={!input.trim()}
            className="grid h-11 w-11 place-items-center rounded-full bg-ink text-void transition disabled:opacity-20"
          >
            <ArrowUp size={18} />
          </button>
        )}
      </form>
      <p className="label mt-3 text-center !text-faint">Not a pastor or counselor · In crisis, call or text 988</p>
    </div>
  );
}
