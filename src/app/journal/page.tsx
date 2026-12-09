"use client";

import { Bookmark, Feather, RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { parseRef, refHref } from "@/lib/refs";
import { KEYS, uid, useLocal, type JournalEntry, type SavedVerse } from "@/lib/store";

const PROMPTS = [
  "What is weighing on me today?",
  "Where did I see God's kindness today?",
  "What do I need to confess—and make right?",
  "What verse stuck with me, and why?",
  "What would a wiser me do tomorrow?",
  "Who do I need to forgive?",
  "What am I afraid of right now?",
];

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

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
    <div className="mx-auto max-w-2xl pt-10 sm:pt-16">
      <div className="flex items-end justify-between">
        <h1 className="font-display text-6xl sm:text-7xl">
          {tab === "journal" ? (
            <>
              Jour<i>nal</i>
            </>
          ) : (
            <>
              Kept <i>words</i>
            </>
          )}
        </h1>
        <div className="flex rounded-full border border-line p-1">
          {(
            [
              ["journal", Feather, entries.length],
              ["saved", Bookmark, saved.length],
            ] as const
          ).map(([id, Icon, count]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-label={id}
              className={`flex items-center gap-1.5 rounded-full px-3 py-2 transition ${
                tab === id ? "bg-white/10 text-ink" : "text-faint hover:text-muted"
              }`}
            >
              <Icon size={15} strokeWidth={1.5} />
              <span className="font-mono text-[0.65rem]">{ready ? count : "·"}</span>
            </button>
          ))}
        </div>
      </div>

      {tab === "journal" && (
        <>
          <div className="mt-10 rounded-3xl border border-line bg-surface p-6">
            <div className="flex items-start justify-between gap-3">
              <p className="font-display text-2xl italic text-gold">{prompt}</p>
              <button
                onClick={() => setPrompt(PROMPTS[(PROMPTS.indexOf(prompt) + 1) % PROMPTS.length])}
                aria-label="Another prompt"
                className="mt-1 text-faint transition hover:text-ink"
              >
                <RefreshCw size={15} />
              </button>
            </div>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={5}
              placeholder="…"
              className="mt-4 w-full resize-none bg-transparent font-serif text-xl leading-relaxed outline-none placeholder:text-faint"
            />
            <div className="flex justify-end">
              <button
                onClick={add}
                disabled={!draft.trim()}
                className="rounded-full bg-ink px-5 py-2 font-mono text-xs uppercase tracking-widest text-void transition disabled:opacity-20"
              >
                Keep
              </button>
            </div>
          </div>

          {/* stacked pages */}
          <div className="mt-8 space-y-3">
            {entries.map((e, i) => (
              <article
                key={e.id}
                className="rise group rounded-3xl border border-line bg-surface/60 p-6"
                style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
              >
                <div className="flex items-center justify-between">
                  <p className="label">
                    {fmt(e.date)}
                    {e.reference && <span className="!text-gold"> · {e.reference}</span>}
                  </p>
                  <button
                    onClick={() => confirm("Delete this entry? This can't be undone.") && setEntries((x) => x.filter((y) => y.id !== e.id))}
                    aria-label="Delete"
                    className="text-faint opacity-0 transition hover:text-ink group-hover:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                {e.prompt && !e.reference && <p className="mt-3 font-display text-lg italic text-muted">{e.prompt}</p>}
                <p className="mt-3 whitespace-pre-wrap font-serif text-xl leading-relaxed">{e.body}</p>
                {e.word && (
                  <p className="mt-4 border-l border-gold/40 pl-4 font-serif text-lg italic leading-relaxed text-muted">{e.word}</p>
                )}
                {!!e.refs?.length && (
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
                    {e.refs.map((r) => {
                      const ref = parseRef(r);
                      return ref ? (
                        <Link key={r} href={refHref(ref)} className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-gold hover:underline">
                          {r}
                        </Link>
                      ) : null;
                    })}
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      )}

      {tab === "saved" && (
        <div className="mt-10 space-y-3">
          {ready && saved.length === 0 && (
            <p className="py-16 text-center font-display text-2xl italic text-faint">Save verses while you read.</p>
          )}
          {saved.map((s) => (
            <div key={s.id} className="group rounded-3xl border border-line bg-surface p-6">
              <p className="font-serif text-xl leading-relaxed">{s.text}</p>
              <div className="mt-4 flex items-center justify-between">
                <Link href={s.href} className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-gold hover:underline">
                  {s.reference}
                </Link>
                <button
                  onClick={() => setSaved((x) => x.filter((y) => y.id !== s.id))}
                  aria-label="Remove"
                  className="text-faint opacity-0 transition hover:text-ink group-hover:opacity-100"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
