"use client";

import { useEffect, useRef, useState } from "react";
import type { StudyMode } from "@/lib/companion";
import { KEYS, uid, useLocal, type JournalEntry } from "@/lib/store";
import { useAIStream } from "@/lib/useStream";
import Markdown from "./Markdown";

type Tab = Exclude<StudyMode, "book"> | "ask" | "intro";

const TABS: { id: Tab; label: string; hint: string }[] = [
  { id: "explain", label: "Explain", hint: "Verse-by-verse study notes" },
  { id: "context", label: "Background", hint: "Who, when, why, and what's around it" },
  { id: "crossrefs", label: "Cross-refs", hint: "Where else the Bible connects" },
  { id: "apply", label: "Live it out", hint: "What this means for your day" },
  { id: "reflect", label: "Reflect", hint: "Journal questions + write" },
  { id: "ask", label: "Ask", hint: "Ask anything about this passage" },
  { id: "intro", label: "Book intro", hint: "Overview of the whole book" },
];

interface Props {
  bookName: string;
  reference: string;
  passage: string;
  isRange: boolean;
  onClear: () => void;
  journalRef: string;
}

export default function StudyPanel({ bookName, reference, passage, isRange, onClear, journalRef }: Props) {
  const [tab, setTab] = useState<Tab | null>(null);
  const [cache, setCache] = useState<Record<string, string>>({});
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const { text, loading, run, stop } = useAIStream();
  const activeKey = useRef("");

  const keyFor = (t: Tab) => (t === "intro" ? `intro:${bookName}` : t === "ask" ? `ask:${reference}:${asked}` : `${t}:${reference}`);

  const open = (t: Tab) => {
    setTab(t);
    if (t === "ask") return;
    const key = keyFor(t);
    if (cache[key]) return;
    activeKey.current = key;
    const payload =
      t === "intro"
        ? { kind: "study", mode: "book", reference: bookName }
        : { kind: "study", mode: t, reference, passage };
    run(payload, (full) => !full.includes("⚠️") && setCache((c) => ({ ...c, [key]: full })));
  };

  // Selection changed: re-run the open tab for the new passage.
  useEffect(() => {
    if (tab && tab !== "ask" && tab !== "intro") open(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference]);

  const askQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;
    setAsked(q);
    const key = `ask:${reference}:${q}`;
    activeKey.current = key;
    run(
      {
        kind: "chat",
        context: reference,
        messages: [{ role: "user", content: `About ${reference}:\n"${passage.slice(0, 6000)}"\n\nMy question: ${q}` }],
      },
      (full) => !full.includes("⚠️") && setCache((c) => ({ ...c, [key]: full })),
    );
  };

  const current = tab ? keyFor(tab) : "";
  const body = cache[current] ?? (activeKey.current === current ? text : "");
  const streaming = loading && activeKey.current === current;

  return (
    <div className="flex max-h-full flex-col overflow-hidden rounded-2xl border border-line bg-card">
      <div className="border-b border-line px-5 pb-3 pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-widest text-muted">Studying</p>
          {isRange && (
            <button onClick={onClear} className="text-xs text-muted hover:text-ink">
              Whole chapter
            </button>
          )}
        </div>
        <p className="font-serif text-xl font-semibold">{reference}</p>
        <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => open(t.id)}
              title={t.hint}
              className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs transition ${
                tab === t.id ? "border-gold bg-gold text-paper" : "border-line hover:border-gold"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-48 flex-1 overflow-y-auto px-5 py-4">
        {!tab && <EmptyState />}

        {tab === "ask" && (
          <form onSubmit={askQuestion} className="mb-4 flex gap-2">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`e.g. "What does 'born again' mean?"`}
              className="flex-1 rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-gold"
            />
            <button className="rounded-lg bg-gold px-3 text-sm text-paper disabled:opacity-50" disabled={loading}>
              Ask
            </button>
          </form>
        )}

        {tab && (tab !== "ask" || asked) && (
          <>
            {!body && streaming && <Thinking />}
            {body && <Markdown text={body} streaming={streaming} />}
            {streaming && (
              <button onClick={stop} className="mt-3 text-xs text-muted hover:text-ink">
                Stop
              </button>
            )}
          </>
        )}

        {tab === "reflect" && !streaming && body && <JournalBox reference={journalRef} prompts={body} />}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="space-y-3 text-sm text-muted">
      <p>
        Read slowly first. Then pick a tool above—or tap a verse to focus on just that part.
      </p>
      <ul className="space-y-1.5">
        <li><b className="text-ink">Explain</b> — study-Bible style notes, verse by verse</li>
        <li><b className="text-ink">Background</b> — history and setting</li>
        <li><b className="text-ink">Cross-refs</b> — related passages (all clickable)</li>
        <li><b className="text-ink">Live it out</b> — practical application + prayer</li>
        <li><b className="text-ink">Reflect</b> — journal questions, saved to your journal</li>
      </ul>
    </div>
  );
}

function Thinking() {
  return (
    <div className="flex items-center gap-2 text-sm text-muted">
      <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-gold" />
      Studying the passage…
    </div>
  );
}

function JournalBox({ reference, prompts }: { reference: string; prompts: string }) {
  const [, setJournal] = useLocal<JournalEntry[]>(KEYS.journal, []);
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState(false);
  const save = () => {
    if (!draft.trim()) return;
    setJournal((j) => [
      { id: uid(), date: new Date().toISOString(), reference, prompt: prompts, body: draft.trim() },
      ...j,
    ]);
    setDraft("");
    setSaved(true);
  };
  return (
    <div className="mt-5 border-t border-line pt-4">
      <label className="text-xs font-medium uppercase tracking-widest text-muted">Your reflection</label>
      <textarea
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          setSaved(false);
        }}
        rows={6}
        placeholder="Write honestly. This stays on your device."
        className="mt-2 w-full rounded-lg border border-line bg-paper p-3 font-serif text-[0.95rem] leading-relaxed outline-none focus:border-gold"
      />
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-olive">{saved ? "Saved to your journal ✓" : ""}</span>
        <button onClick={save} className="rounded-lg bg-gold px-3 py-1.5 text-sm text-paper">
          Save to journal
        </button>
      </div>
    </div>
  );
}
