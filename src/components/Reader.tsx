"use client";

import { ArrowLeft, ArrowRight, BookMarked, Bookmark, BookmarkCheck, Shuffle, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { chapterHref, getBook, neighbor } from "@/lib/books";
import { TRANSLATIONS, type Translation, type Verse } from "@/lib/bible";
import { KEYS, logReading, useLocal, type SavedVerse } from "@/lib/store";
import { TOOLS, type Tool } from "@/lib/tools";
import ReadingHistory from "./ReadingHistory";
import StudyDrawer from "./StudyDrawer";

interface Props {
  bookSlug: string;
  chapter: number;
  verses: Verse[];
  translation: Translation;
}

export default function Reader({ bookSlug, chapter, verses, translation }: Props) {
  const book = getBook(bookSlug)!;
  const router = useRouter();
  const search = useSearchParams();
  const [range, setRange] = useState<[number, number] | null>(null);
  const [flash, setFlash] = useState<[number, number] | null>(null);
  const [tool, setTool] = useState<Tool | null>(null);
  const [picker, setPicker] = useState(false);
  const [saved, setSaved] = useLocal<SavedVerse[]>(KEYS.saved, []);
  const [hintSeen, setHintSeen] = useLocal<boolean>("beq.hintSeen", false);
  const [, setPreferred] = useLocal<Translation>(KEYS.translation, "web");

  const name = book.slug === "psalms" ? "Psalm" : book.name;
  const tq = translation === "web" ? "" : `?t=${translation}`;
  const prev = neighbor(book, chapter, -1);
  const next = neighbor(book, chapter, 1);

  // Arriving from a link like ?v=28-30: highlight and scroll to those verses.
  useEffect(() => {
    const v = search.get("v");
    setRange(null);
    setPicker(false);
    if (!v) {
      window.scrollTo({ top: 0 });
      return;
    }
    const [a, b] = v.split("-").map(Number);
    if (!a) return;
    const r: [number, number] = [a, b || a];
    setRange(r);
    setFlash(r);
    setTimeout(() => document.getElementById(`v${a}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
  }, [search, bookSlug, chapter]);

  useEffect(() => {
    const raw = search.get("v");
    const match = raw?.match(/^(\d+)(?:-(\d+))?$/);
    if (match) {
      const start = Number(match[1]);
      const end = match[2] ? Number(match[2]) : start;
      if (start > 0) {
        logReading({
          reference: `${name} ${chapter}:${start}${end !== start ? `–${end}` : ""}`,
          href: `${chapterHref(book, chapter)}?v=${start}-${end}#v${start}`,
        });
        return;
      }
    }
    logReading({ reference: `${name} ${chapter}`, href: chapterHref(book, chapter) });
  }, [book, chapter, name, search]);

  const selectedText = useMemo(() => {
    const [a, b] = range ?? [1, verses.length];
    return verses
      .filter((v) => v.verse >= a && v.verse <= b)
      .map((v) => `${v.verse} ${v.text}`)
      .join(" ");
  }, [range, verses]);

  const short = range ? `${chapter}:${range[0]}${range[1] !== range[0] ? `–${range[1]}` : ""}` : `${chapter}`;
  const reference = `${name} ${short}`;

  const clickVerse = (n: number) => {
    setFlash(null);
    if (!hintSeen) setHintSeen(true);
    setRange((r) => {
      if (!r) return [n, n];
      if (r[0] === n && r[1] === n) return null;
      if (n >= r[0] && n <= r[1]) return [n, n];
      return [Math.min(r[0], n), Math.max(r[1], n)];
    });
  };

  const savedId = range ? `${book.slug}/${chapter}/${range[0]}-${range[1]}` : "";
  const isSaved = saved.some((s) => s.id === savedId);
  const toggleSave = () => {
    if (!range) return;
    if (isSaved) return setSaved((s) => s.filter((x) => x.id !== savedId));
    setSaved((s) => [
      {
        id: savedId,
        reference,
        text: selectedText.replace(/\b\d+ /g, ""),
        href: `${chapterHref(book, chapter)}?v=${range[0]}-${range[1]}#v${range[0]}`,
        date: new Date().toISOString(),
      },
      ...s,
    ]);
  };

  return (
    <div className={`transition-[padding] duration-500 ${tool ? "lg:pr-[440px]" : ""}`}>
      {/* Title */}
      <header className="mx-auto max-w-2xl pt-10 text-center sm:pt-16">
        <p className="label">
          {book.testament === "OT" ? "Old Testament" : "New Testament"} · {book.section}
        </p>
        <button
          onClick={() => setPicker((p) => !p)}
          className="mt-4 font-display text-6xl leading-none transition hover:text-gold sm:text-8xl"
          title="Choose chapter"
        >
          {name} <span className="italic">{chapter}</span>
        </button>
        <p className="mx-auto mt-4 max-w-md font-serif text-lg italic text-muted">{book.theme}</p>

        <div className="mt-6 flex items-center justify-center gap-2">
          <div className="flex rounded-full border border-line p-0.5">
            {(Object.keys(TRANSLATIONS) as Translation[]).map((t) => (
              <button
                key={t}
                title={TRANSLATIONS[t]}
                onClick={() => {
                  setPreferred(t);
                  router.push(`${chapterHref(book, chapter)}${t === "web" ? "" : `?t=${t}`}`);
                }}
                className={`rounded-full px-3 py-1 font-mono text-[0.65rem] uppercase tracking-widest transition ${
                  t === translation ? "bg-white/10 text-ink" : "text-faint hover:text-muted"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            onClick={() => setTool("intro")}
            title="About this book"
            className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:border-line-strong hover:text-ink"
          >
            <BookMarked size={14} />
          </button>
          <Link
            href="/random"
            prefetch={false}
            title="Open somewhere else"
            className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:border-line-strong hover:text-ink"
          >
            <Shuffle size={14} />
          </Link>
        </div>

      <ReadingHistory variant="inline" current={`/read/${book.slug}/${chapter}`} />

      {picker && (
          <div className="rise mx-auto mt-6 flex max-w-xl flex-wrap justify-center gap-1">
            {Array.from({ length: book.chapters }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={`/read/${book.slug}/${n}${tq}`}
                className={`grid h-9 w-9 place-items-center rounded-full font-mono text-xs transition ${
                  n === chapter ? "bg-ink text-void" : "text-muted hover:bg-white/10 hover:text-ink"
                }`}
              >
                {n}
              </Link>
            ))}
          </div>
        )}
      </header>

      <div className="mx-auto my-12 h-px max-w-2xl bg-gradient-to-r from-transparent via-line-strong to-transparent" />

      {/* Scripture */}
      <article className="scripture mx-auto max-w-2xl">
        {verses.map((v) => {
          const sel = range && v.verse >= range[0] && v.verse <= range[1];
          const fl = flash && v.verse >= flash[0] && v.verse <= flash[1];
          return (
            <span
              key={v.verse}
              id={`v${v.verse}`}
              onClick={() => clickVerse(v.verse)}
              className={`verse ${sel ? "selected" : ""} ${fl ? "flash" : ""}`}
            >
              <sup className="ml-1 mr-1 select-none font-mono text-[0.55rem] text-ember/80">{v.verse}</sup>
              {v.text}{" "}
            </span>
          );
        })}
      </article>

      {/* Turn the page */}
      <nav className="mx-auto mt-16 flex max-w-2xl items-center justify-between gap-4">
        {prev ? (
          <Link href={chapterHref(prev.book, prev.chapter) + tq} className="group flex items-center gap-3 text-muted transition hover:text-ink">
            <ArrowLeft size={18} className="transition group-hover:-translate-x-1" />
            <span className="font-display text-2xl">
              {prev.book.slug === "psalms" ? "Psalm" : prev.book.name} <i>{prev.chapter}</i>
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={chapterHref(next.book, next.chapter) + tq} className="group flex items-center gap-3 text-right text-muted transition hover:text-ink">
            <span className="font-display text-2xl">
              {next.book.slug === "psalms" ? "Psalm" : next.book.name} <i>{next.chapter}</i>
            </span>
            <ArrowRight size={18} className="transition group-hover:translate-x-1" />
          </Link>
        )}
      </nav>
      <p className="label mx-auto mt-10 max-w-2xl text-center !text-faint">{TRANSLATIONS[translation]} · Public domain</p>

      {/* Study dock */}
      <div
        className={`fixed bottom-4 left-1/2 z-30 max-w-[calc(100vw-12px)] -translate-x-1/2 transition-all duration-500 sm:bottom-5 ${
          tool ? "max-lg:pointer-events-none max-lg:translate-y-24 max-lg:opacity-0 lg:left-[calc(50%-220px)]" : ""
        }`}
      >
        {!hintSeen && !range && (
          <p className="label mb-2 text-center !text-faint">Tap any verse</p>
        )}
        <div className="glass flex items-center rounded-full p-1 shadow-2xl shadow-black/60 sm:gap-0.5 sm:p-1.5">
          <button
            onClick={() => setRange(null)}
            title={range ? "Back to whole chapter" : "Whole chapter"}
            className={`flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 font-mono text-xs transition sm:h-10 sm:px-3 ${
              range ? "bg-ember/15 text-ember" : "text-muted"
            }`}
          >
            {short}
            {range && <X size={12} />}
          </button>
          <span className="mx-0.5 h-5 w-px shrink-0 bg-line sm:mx-1" />
          {TOOLS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTool((t) => (t === id ? null : id))}
              className={`group relative grid h-9 w-9 shrink-0 place-items-center rounded-full transition sm:h-10 sm:w-10 ${
                tool === id ? "bg-ink text-void" : "text-muted hover:bg-white/10 hover:text-ink"
              }`}
              aria-label={label}
            >
              <Icon size={17} strokeWidth={1.5} />
              <span className="label pointer-events-none absolute -top-8 whitespace-nowrap rounded-md bg-raised px-2 py-1 !text-ink opacity-0 transition group-hover:opacity-100">
                {label}
              </span>
            </button>
          ))}
          {range && (
            <>
              <span className="mx-0.5 h-5 w-px shrink-0 bg-line sm:mx-1" />
              <button
                onClick={toggleSave}
                aria-label={isSaved ? "Saved" : "Save verses"}
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition sm:h-10 sm:w-10 ${
                  isSaved ? "text-gold" : "text-muted hover:bg-white/10 hover:text-ink"
                }`}
              >
                {isSaved ? <BookmarkCheck size={17} strokeWidth={1.5} /> : <Bookmark size={17} strokeWidth={1.5} />}
              </button>
            </>
          )}
        </div>
      </div>

      <StudyDrawer
        key={`${book.slug}-${chapter}-${translation}`}
        tool={tool}
        onTool={setTool}
        bookName={book.name}
        reference={reference}
        passage={selectedText}
      />
    </div>
  );
}
