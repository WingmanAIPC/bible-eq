"use client";

import Link from "next/link";
import { useState } from "react";
import { KEYS, uid, useLocal, type JournalEntry, type SavedVerse } from "@/lib/store";

const PROMPTS = [
  "What is weighing on me today, and have I told God about it?",
  "Where did I see God's kindness in the last 24 hours?",
  "What is one thing I need to confess—and to whom do I need to make it right?",
  "What verse or idea stuck with me today? Why?",
  "What would a wiser, more disciplined version of me do tomorrow?",
  "Who do I need to forgive?",
  "What am I afraid of right now? What does God say about it?",
];

export default function JournalPage() {
  const [entries, setEntries, ready] = useLocal<JournalEntry[]>(KEYS.journal, []);
  const [saved, setSaved] = useLocal<SavedVerse[]>(KEYS.saved, []);
  const [tab, setTab] = useState<"journal" | "saved">("journal");
  const [draft, setDraft] = useState("");
  const [prompt, setPrompt] = useState(() => PROMPTS[new Date().getDate() % PROMPTS.length]);

  const add = () => {
    if (!draft.trim()) return;
    setEntries((e) => [{ id: uid(), date: new Date().toISOString(), prompt, body: draft.trim() }, ...e]);
    setDraft("");
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-serif text-3xl font-semibold">Journal</h1>
      <p className="mt-1 text-muted">Write it down. Everything here stays on this device.</p>

      <div className="mt-5 flex gap-2">
        {(["journal", "saved"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm ${tab === t ? "bg-gold text-paper" : "border border-line"}`}
          >
            {t === "journal" ? `Entries (${entries.length})` : `Saved verses (${saved.length})`}
          </button>
        ))}
      </div>

      {tab === "journal" && (
        <>
          <div className="mt-5 rounded-2xl border border-line bg-card p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="font-serif text-lg italic">{prompt}</p>
              <button
                onClick={() => setPrompt(PROMPTS[(PROMPTS.indexOf(prompt) + 1) % PROMPTS.length])}
                className="shrink-0 text-xs text-muted hover:text-ink"
              >
                Another prompt ↻
              </button>
            </div>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={6}
              placeholder="Start writing…"
              className="mt-3 w-full rounded-lg border border-line bg-paper p-3 font-serif leading-relaxed outline-none focus:border-gold"
            />
            <div className="mt-2 text-right">
              <button onClick={add} disabled={!draft.trim()} className="rounded-lg bg-gold px-4 py-2 text-sm text-paper disabled:opacity-40">
                Save entry
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {ready && entries.length === 0 && (
              <p className="text-sm text-muted">
                No entries yet. You can also journal from any chapter using the <b>Reflect</b> tool.
              </p>
            )}
            {entries.map((e) => (
              <article key={e.id} className="rounded-2xl border border-line bg-card p-5">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>
                    {new Date(e.date).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric", year: "numeric" })}
                    {e.reference && <> · <span className="font-medium text-gold">{e.reference}</span></>}
                  </span>
                  <button
                    onClick={() => confirm("Delete this entry? This can't be undone.") && setEntries((x) => x.filter((y) => y.id !== e.id))}
                    className="hover:text-ink"
                  >
                    Delete
                  </button>
                </div>
                {e.prompt && !e.reference && <p className="mt-2 text-sm italic text-muted">{e.prompt}</p>}
                <p className="mt-2 whitespace-pre-wrap font-serif leading-relaxed">{e.body}</p>
              </article>
            ))}
          </div>
        </>
      )}

      {tab === "saved" && (
        <div className="mt-5 space-y-3">
          {ready && saved.length === 0 && (
            <p className="text-sm text-muted">Tap verses while reading and choose “Save these verses” to keep them here.</p>
          )}
          {saved.map((s) => (
            <div key={s.id} className="rounded-2xl border border-line bg-card p-5">
              <p className="font-serif leading-relaxed">{s.text}</p>
              <div className="mt-2 flex items-center justify-between text-sm">
                <Link href={s.href} className="font-medium text-gold hover:underline">{s.reference}</Link>
                <button onClick={() => setSaved((x) => x.filter((y) => y.id !== s.id))} className="text-xs text-muted hover:text-ink">
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
