"use client";

import { ArrowUp, Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { KEYS, uid, useLocal, type JournalEntry } from "@/lib/store";
import { TOOLS, toolMeta, type Tool } from "@/lib/tools";
import { useAIStream } from "@/lib/useStream";
import Markdown from "./Markdown";

interface Props {
  tool: Tool | null;
  onTool: (t: Tool | null) => void;
  bookName: string;
  reference: string;
  passage: string;
}

export default function StudyDrawer({ tool, onTool, bookName, reference, passage }: Props) {
  const [cache, setCache] = useState<Record<string, string>>({});
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const { text, loading, run, stop } = useAIStream();
  const activeKey = useRef("");
  const scroller = useRef<HTMLDivElement>(null);

  const keyFor = (t: Tool) =>
    t === "intro" ? `intro:${bookName}` : t === "ask" ? `ask:${reference}:${asked}` : `${t}:${reference}`;

  const remember = (key: string) => (full: string) => {
    if (!full.includes("⚠️")) setCache((c) => ({ ...c, [key]: full }));
  };

  // Open tool or change selection → fetch (once per tool + passage).
  useEffect(() => {
    if (!tool || tool === "ask") return;
    const key = keyFor(tool);
    scroller.current?.scrollTo({ top: 0 });
    if (cache[key]) return;
    activeKey.current = key;
    run(
      tool === "intro"
        ? { kind: "study", mode: "book", reference: bookName }
        : { kind: "study", mode: tool, reference, passage },
      remember(key),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool, reference]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onTool(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onTool]);

  const ask = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || loading) return;
    setAsked(q);
    setQuestion("");
    const key = `ask:${reference}:${q}`;
    activeKey.current = key;
    run(
      {
        kind: "chat",
        context: reference,
        messages: [{ role: "user", content: `About ${reference}:\n"${passage.slice(0, 6000)}"\n\nMy question: ${q}` }],
      },
      remember(key),
    );
  };

  const current = tool ? keyFor(tool) : "";
  const body = cache[current] ?? (activeKey.current === current ? text : "");
  const streaming = loading && activeKey.current === current;
  const meta = tool ? toolMeta(tool) : null;

  return (
    <>
      {/* mobile scrim */}
      <div
        onClick={() => onTool(null)}
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden ${tool ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        aria-hidden={!tool}
        className={`fixed z-50 flex flex-col border-line bg-surface/95 backdrop-blur-2xl transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)]
          inset-x-0 bottom-0 h-[82vh] rounded-t-3xl border-t
          lg:inset-x-auto lg:right-0 lg:top-14 lg:h-auto lg:w-[440px] lg:rounded-none lg:border-l lg:border-t-0
          ${tool ? "translate-y-0 lg:translate-x-0" : "translate-y-full lg:translate-x-full lg:translate-y-0"}`}
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-white/15 lg:hidden" />
        {meta && (
          <div className="flex items-start justify-between gap-3 px-6 pb-4 pt-5">
            <div>
              <p className="label">{tool === "intro" ? bookName : reference}</p>
              <h2 className="mt-1 flex items-center gap-2.5 font-display text-3xl">
                <meta.icon size={20} strokeWidth={1.4} className="text-gold" />
                {meta.label}
              </h2>
            </div>
            <button
              onClick={() => onTool(null)}
              aria-label="Close"
              className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-white/10 hover:text-ink"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* quick switch */}
        <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line px-5 pb-3">
          {TOOLS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onTool(id)}
              title={label}
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition ${
                tool === id ? "bg-white/10 text-ink" : "text-faint hover:text-ink"
              }`}
            >
              <Icon size={16} strokeWidth={1.5} />
            </button>
          ))}
        </div>

        <div ref={scroller} className="flex-1 overflow-y-auto px-6 py-6">
          {tool === "ask" && (
            <form onSubmit={ask} className="relative mb-6">
              <input
                autoFocus
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What does this mean?"
                className="w-full rounded-full border border-line bg-white/[0.03] py-3 pl-5 pr-12 font-serif text-lg outline-none placeholder:text-faint focus:border-line-strong"
              />
              <button
                disabled={!question.trim() || loading}
                aria-label="Ask"
                className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-ink text-void transition disabled:opacity-20"
              >
                <ArrowUp size={16} />
              </button>
            </form>
          )}
          {tool === "ask" && asked && <p className="mb-4 font-serif text-lg italic text-muted">{asked}</p>}

          {tool && (tool !== "ask" || asked) && (
            <>
              {!body && streaming && <Breathing />}
              {body && <Markdown text={body} streaming={streaming} />}
              {streaming && (
                <button onClick={stop} className="label mt-4 hover:!text-ink">
                  Stop
                </button>
              )}
            </>
          )}

          {tool === "reflect" && !streaming && body && <JournalBox reference={reference} prompts={body} />}
        </div>
      </aside>
    </>
  );
}

/** Calm loading state: a slow pulse of light. */
function Breathing() {
  return (
    <div className="flex items-center gap-3 py-2">
      <span className="relative flex h-3 w-3">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold/60" />
        <span className="relative inline-flex h-3 w-3 rounded-full bg-gradient-to-br from-gold to-ember" />
      </span>
      <span className="label">Reading</span>
    </div>
  );
}

function JournalBox({ reference, prompts }: { reference: string; prompts: string }) {
  const [, setJournal] = useLocal<JournalEntry[]>(KEYS.journal, []);
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState(false);
  const save = () => {
    if (!draft.trim()) return;
    setJournal((j) => [{ id: uid(), date: new Date().toISOString(), reference, prompt: prompts, body: draft.trim() }, ...j]);
    setDraft("");
    setSaved(true);
  };
  return (
    <div className="mt-8 rounded-2xl border border-line bg-white/[0.02] p-4">
      <textarea
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          setSaved(false);
        }}
        rows={6}
        placeholder="Write honestly…"
        className="w-full resize-none bg-transparent font-serif text-lg leading-relaxed outline-none placeholder:text-faint"
      />
      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="label flex items-center gap-1 !text-gold">
            <Check size={12} /> Saved
          </span>
        )}
        <button
          onClick={save}
          disabled={!draft.trim()}
          className="rounded-full bg-ink px-4 py-2 font-mono text-xs uppercase tracking-widest text-void transition disabled:opacity-20"
        >
          Keep
        </button>
      </div>
    </div>
  );
}
