"use client";

import { ArrowUp, ArrowUpRight, Feather, Flame, Footprints, MessageCircle, Plus, Square, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { findBook } from "@/lib/books";
import { FEELINGS } from "@/lib/feelings";
import { exactRef, parseRef, refHref, refLabel } from "@/lib/refs";
import { KEYS, uid, useLocal, type JournalEntry } from "@/lib/store";
import { useAIStream } from "@/lib/useStream";
import Markdown from "./Markdown";

const PLACEHOLDERS = [
  "What's on your heart?",
  "I can't stop worrying about…",
  "Today I'm grateful for…",
  "How do I forgive someone who…",
  "I keep failing at…",
  "What does the Bible say about…",
];

type Card = { label: string; href: string; text: string };

/** Split the reply ("REFS: … WORD: … STEP: … PRAYER: …") into its parts as it streams in. */
function parse(raw: string) {
  const [body, error = ""] = raw.replace(/\*\*/g, "").split(/(?=⚠️)/, 2);
  const structured = !body.trim() || /^\s*REFS\s*:/i.test(body);
  const grab = (tag: string) =>
    new RegExp(`${tag}\\s*:\\s*([\\s\\S]*?)(?=\\n\\s*(?:REFS|WORD|STEP|PRAYER)\\s*:|$)`, "i").exec(body)?.[1].trim() ?? "";
  const refsDone = /REFS\s*:[^\n]*\n/i.test(body);
  const refs = refsDone
    ? grab("REFS")
        .split(";")
        .map((s) => parseRef(s))
        .filter((r) => r !== null)
        .slice(0, 3)
        .map((r) => refLabel(r))
    : [];
  return { structured, refs, refsDone, word: grab("WORD"), step: grab("STEP"), prayer: grab("PRAYER"), error: error.trim(), body };
}

export default function HeartBox() {
  const router = useRouter();
  const [, setJournal] = useLocal<JournalEntry[]>(KEYS.journal, []);
  const [draft, setDraft] = useState("");
  const [entry, setEntry] = useState<{ id: string; text: string } | null>(null);
  const [kept, setKept] = useState(true);
  const [cards, setCards] = useState<Record<string, Card | null>>({});
  const [ph, setPh] = useState(0);
  const { text, loading, run, stop, setText } = useAIStream();
  const input = useRef<HTMLTextAreaElement>(null);
  const answer = useRef<HTMLDivElement>(null);

  const reply = useMemo(() => parse(text), [text]);

  // Gently cycle the placeholder while the box is empty.
  useEffect(() => {
    if (draft) return;
    const t = setInterval(() => setPh((i) => (i + 1) % PLACEHOLDERS.length), 3800);
    return () => clearInterval(t);
  }, [draft]);

  // Fetch the real verse text for each passage as soon as the references arrive.
  useEffect(() => {
    for (const label of reply.refs) {
      if (label in cards) continue;
      setCards((c) => ({ ...c, [label]: null }));
      fetch(`/api/passage?ref=${encodeURIComponent(label)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((card: Card | null) => setCards((c) => ({ ...c, [label]: card ?? { label, href: "#", text: "" } })))
        .catch(() => {});
    }
  }, [reply.refs, cards]);

  const grow = () => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 260)}px`;
  };

  const submit = () => {
    const t = draft.trim();
    if (!t || loading) return;

    // Typed a passage or a book name? Just go there.
    const ref = exactRef(t);
    if (ref) return router.push(refHref(ref));
    const book = findBook(t);
    if (book) return router.push(`/read/${book.slug}/1`);

    const id = uid();
    setJournal((j) => [{ id, date: new Date().toISOString(), body: t }, ...j]);
    setKept(true);
    setEntry({ id, text: t });
    setCards({});
    setDraft("");
    requestAnimationFrame(grow);
    setTimeout(() => answer.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);

    run({ kind: "seek", text: t }, (full) => {
      const p = parse(full);
      if (!p.structured || p.error) return;
      setJournal((j) => j.map((e) => (e.id === id ? { ...e, refs: p.refs, word: p.word } : e)));
    });
  };

  const toggleKeep = () => {
    if (!entry) return;
    if (kept) {
      setJournal((j) => j.filter((e) => e.id !== entry.id));
    } else {
      const p = parse(text);
      setJournal((j) => [
        { id: entry.id, date: new Date().toISOString(), body: entry.text, refs: p.refs, word: p.word || undefined },
        ...j,
      ]);
    }
    setKept((k) => !k);
  };

  const reset = () => {
    stop();
    setText("");
    setEntry(null);
    setCards({});
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => input.current?.focus(), 300);
  };

  return (
    <div className="w-full max-w-2xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="glass flex items-end gap-2 rounded-[1.75rem] p-2 pl-5 shadow-2xl shadow-black/50 transition focus-within:border-line-strong"
      >
        <Feather size={16} strokeWidth={1.5} className="mb-3.5 shrink-0 text-gold/70" />
        <textarea
          ref={input}
          value={draft}
          rows={1}
          onChange={(e) => {
            setDraft(e.target.value);
            grow();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={PLACEHOLDERS[ph]}
          aria-label="What's on your heart?"
          className="min-h-11 flex-1 resize-none bg-transparent py-2.5 font-serif text-xl outline-none placeholder:text-faint placeholder:transition"
        />
        {loading ? (
          <button type="button" onClick={stop} aria-label="Stop" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-ink">
            <Square size={13} fill="currentColor" />
          </button>
        ) : (
          <button
            aria-label="Send"
            disabled={!draft.trim()}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-void transition disabled:opacity-20"
          >
            <ArrowUp size={18} />
          </button>
        )}
      </form>

      {!entry && (
        <div className="mt-5 flex flex-wrap justify-center gap-1.5">
          {FEELINGS.map((f) => (
            <Link
              key={f.slug}
              href={`/feelings/${f.slug}`}
              className="group flex items-center gap-1.5 rounded-full px-3 py-1.5 font-serif text-base text-muted transition hover:bg-white/5 hover:text-ink"
            >
              <span className="h-1.5 w-1.5 rounded-full transition group-hover:scale-150" style={{ background: f.hue }} />
              {f.word}
            </Link>
          ))}
        </div>
      )}

      {entry && (
        <div ref={answer} className="mt-12 scroll-mt-24 text-left">
          <p className="line-clamp-4 font-display text-3xl italic leading-tight text-ink/90">{entry.text}</p>

          {!reply.structured ? (
            <div className="mt-8">
              <Markdown text={reply.body + (reply.error ? `\n\n${reply.error}` : "")} streaming={loading} />
            </div>
          ) : (
            <>
              {/* Scripture */}
              <div className="mt-8 space-y-3">
                {!reply.refsDone && loading && <Glimmer />}
                {reply.refs.map((label, i) => {
                  const c = cards[label];
                  return c ? (
                    <Link
                      key={label}
                      href={c.href}
                      className="rise group block rounded-3xl border border-line bg-surface p-6 transition hover:border-line-strong sm:p-7"
                      style={{ animationDelay: `${i * 70}ms` }}
                    >
                      {c.text && <p className="font-serif text-xl leading-relaxed">{c.text}</p>}
                      <p className="mt-3 flex items-center gap-1 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-gold">
                        {c.label}
                        <ArrowUpRight size={12} className="opacity-0 transition group-hover:opacity-100" />
                      </p>
                    </Link>
                  ) : (
                    <Glimmer key={label} />
                  );
                })}
              </div>

              {/* A word */}
              {reply.word && (
                <div className="mt-8 border-l border-gold/40 pl-5">
                  <Markdown text={reply.word} streaming={loading && !reply.step} />
                </div>
              )}

              {(reply.step || reply.prayer) && (
                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  {reply.step && (
                    <section className="rise rounded-3xl border border-line bg-surface p-6">
                      <Footprints size={18} strokeWidth={1.4} className="text-gold" />
                      <p className="mt-3 font-serif text-lg leading-relaxed">{reply.step}</p>
                    </section>
                  )}
                  {reply.prayer && (
                    <section className="rise rounded-3xl bg-bone p-6 text-void">
                      <Flame size={18} strokeWidth={1.4} className="text-ember" />
                      <p className="mt-3 font-serif text-lg italic leading-relaxed">{reply.prayer}</p>
                    </section>
                  )}
                </div>
              )}
              {reply.error && <p className="label mt-6 !text-ember">{reply.error.replace(/\*\*/g, "")}</p>}
            </>
          )}

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={toggleKeep}
              className={`flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-[0.68rem] uppercase tracking-widest transition ${
                kept ? "border-gold/50 text-gold" : "border-line text-muted hover:text-ink"
              }`}
              title={kept ? "Kept in your journal. Tap to remove." : "Keep in your journal"}
            >
              <Feather size={13} /> {kept ? "In journal" : "Keep"}
              {kept && <X size={12} className="opacity-60" />}
            </button>
            <Link
              href={`/ask?q=${encodeURIComponent(entry.text)}`}
              className="flex items-center gap-1.5 rounded-full border border-line px-4 py-2 font-mono text-[0.68rem] uppercase tracking-widest text-muted transition hover:text-ink"
            >
              <MessageCircle size={13} /> Talk it through
            </Link>
            <button
              onClick={reset}
              aria-label="Write something new"
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition hover:text-ink"
            >
              <Plus size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Placeholder while a verse is on its way. */
function Glimmer() {
  return (
    <div className="space-y-3 rounded-3xl border border-line bg-surface p-6 sm:p-7">
      <div className="h-4 w-11/12 animate-pulse rounded-full bg-white/[0.06]" />
      <div className="h-4 w-4/5 animate-pulse rounded-full bg-white/[0.06]" />
      <div className="h-4 w-2/3 animate-pulse rounded-full bg-white/[0.06]" />
      <div className="h-2.5 w-24 animate-pulse rounded-full bg-gold/20" />
    </div>
  );
}
