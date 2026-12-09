"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { chapterHref, getBook, neighbor } from "@/lib/books";
import { TRANSLATIONS, type Translation, type Verse } from "@/lib/bible";
import { KEYS, logReading, useLocal, type SavedVerse } from "@/lib/store";
import StudyPanel from "./StudyPanel";

interface Props {
  bookSlug: string;
  chapter: number;
  verses: Verse[];
  translation: Translation;
  translationName: string;
}

export default function Reader({ bookSlug, chapter, verses, translation, translationName }: Props) {
  const book = getBook(bookSlug)!;
  const router = useRouter();
  const search = useSearchParams();
  const [range, setRange] = useState<[number, number] | null>(null);
  const [flash, setFlash] = useState<[number, number] | null>(null);
  const [saved, setSaved] = useLocal<SavedVerse[]>(KEYS.saved, []);
  const [, setPreferred] = useLocal<Translation>(KEYS.translation, "web");

  const name = book.slug === "psalms" ? "Psalm" : book.name;
  const tq = translation === "web" ? "" : `?t=${translation}`;
  const prev = neighbor(book, chapter, -1);
  const next = neighbor(book, chapter, 1);

  // Arriving from a link like ?v=28-30: highlight and scroll to those verses.
  useEffect(() => {
    const v = search.get("v");
    setRange(null);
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
    logReading({ reference: `${name} ${chapter}`, href: chapterHref(book, chapter) });
  }, [book, chapter, name]);

  const selectedText = useMemo(() => {
    const [a, b] = range ?? [1, verses.length];
    return verses
      .filter((v) => v.verse >= a && v.verse <= b)
      .map((v) => `${v.verse} ${v.text}`)
      .join(" ");
  }, [range, verses]);

  const reference = range
    ? `${name} ${chapter}:${range[0]}${range[1] !== range[0] ? `–${range[1]}` : ""}`
    : `${name} ${chapter}`;

  const clickVerse = (n: number) => {
    setFlash(null);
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
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
      {/* Scripture column */}
      <article>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <Link href="/books" className="text-xs font-medium uppercase tracking-widest text-gold">
              {book.section} · {book.testament === "OT" ? "Old Testament" : "New Testament"}
            </Link>
            <h1 className="mt-1 font-serif text-4xl font-semibold">
              {name} {chapter}
            </h1>
            <p className="mt-1 max-w-xl text-sm text-muted">{book.theme}</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Translation"
              value={translation}
              onChange={(e) => {
                const t = e.target.value as Translation;
                setPreferred(t);
                router.push(`${chapterHref(book, chapter)}${t === "web" ? "" : `?t=${t}`}`);
              }}
              className="rounded-lg border border-line bg-card px-2 py-1.5 text-sm"
            >
              {Object.entries(TRANSLATIONS).map(([k, v]) => (
                <option key={k} value={k}>
                  {k.toUpperCase()} — {v}
                </option>
              ))}
            </select>
            <Link
              href="/random"
              prefetch={false}
              className="rounded-lg border border-line bg-card px-3 py-1.5 text-sm hover:border-gold"
              title="Open to another random chapter"
            >
              ↻ Random
            </Link>
          </div>
        </div>

        <ChapterPicker bookSlug={book.slug} chapter={chapter} total={book.chapters} tq={tq} />

        <p className="mb-3 text-xs text-muted">
          Tap a verse to study it. Tap another to select a range. Tap again to clear.
        </p>

        <div className="scripture rounded-2xl border border-line bg-card px-5 py-6 sm:px-8">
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
                <sup className="mr-0.5 ml-1 select-none font-sans text-[0.62rem] font-semibold text-gold">{v.verse}</sup>
                {v.text}{" "}
              </span>
            );
          })}
        </div>

        <div className="mt-2 flex items-center justify-between text-xs text-muted">
          <span>{translationName} · public domain</span>
          {range && (
            <button onClick={toggleSave} className="rounded-full px-2 py-1 text-gold hover:bg-gold-soft">
              {isSaved ? "★ Saved" : "☆ Save these verses"}
            </button>
          )}
        </div>

        <div className="mt-6 flex justify-between gap-3">
          {prev ? (
            <Link
              href={chapterHref(prev.book, prev.chapter) + tq}
              className="rounded-xl border border-line bg-card px-4 py-3 text-sm hover:border-gold"
            >
              ← {prev.book.name} {prev.chapter}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={chapterHref(next.book, next.chapter) + tq}
              className="rounded-xl border border-line bg-card px-4 py-3 text-sm hover:border-gold"
            >
              {next.book.name} {next.chapter} →
            </Link>
          )}
        </div>
      </article>

      {/* Study column */}
      <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start">
        <StudyPanel
          key={`${book.slug}-${chapter}`}
          bookName={book.name}
          reference={reference}
          passage={selectedText}
          isRange={!!range}
          onClear={() => setRange(null)}
          journalRef={reference}
        />
      </aside>
    </div>
  );
}

function ChapterPicker({ bookSlug, chapter, total, tq }: { bookSlug: string; chapter: number; total: number; tq: string }) {
  if (total === 1) return null;
  return (
    <details className="mb-4 group">
      <summary className="cursor-pointer list-none text-sm text-muted hover:text-ink">
        <span className="group-open:hidden">▸</span>
        <span className="hidden group-open:inline">▾</span> Jump to chapter
      </summary>
      <div className="mt-2 flex flex-wrap gap-1">
        {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
          <Link
            key={n}
            href={`/read/${bookSlug}/${n}${tq}`}
            className={`grid h-8 w-9 place-items-center rounded-md text-xs ${
              n === chapter ? "bg-gold text-paper" : "bg-card hover:bg-gold-soft"
            }`}
          >
            {n}
          </Link>
        ))}
      </div>
    </details>
  );
}
