import { BOOKS, type Book } from "./books";
import { parseRef, refHref, refLabel } from "./refs";

/**
 * Bible text comes from free public APIs serving public-domain translations.
 * (Modern translations like NASB/ESV/NKJV are copyrighted and need a license.)
 */
export const TRANSLATIONS = {
  web: "World English Bible",
  kjv: "King James Version",
  asv: "American Standard Version (1901)",
} as const;
export type Translation = keyof typeof TRANSLATIONS;

export function asTranslation(t: string | undefined | null): Translation {
  return t && t in TRANSLATIONS ? (t as Translation) : "web";
}

export interface Verse {
  verse: number;
  text: string;
}

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

const MONTH = 60 * 60 * 24 * 30; // Scripture doesn't change; cache for a month

/**
 * Primary source: getbible.net (static JSON, no tight rate limit).
 * Backup: bible-api.com (rate-limited to ~15 requests / 30s per IP).
 */
export async function getChapter(
  book: Book,
  chapter: number,
  translation: Translation = "web",
): Promise<Verse[]> {
  const bookNr = BOOKS.indexOf(book) + 1;
  try {
    const res = await fetch(`https://api.getbible.net/v2/${translation}/${bookNr}/${chapter}.json`, {
      next: { revalidate: MONTH },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as { verses: { verse: number; text: string }[] };
    return data.verses.map((v) => ({ verse: v.verse, text: clean(v.text) }));
  } catch {
    const res = await fetch(`https://bible-api.com/data/${translation}/${book.id}/${chapter}`, {
      next: { revalidate: MONTH },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Could not load ${book.name} ${chapter} (${res.status})`);
    const data = (await res.json()) as { verses: { verse: number; text: string }[] };
    return data.verses.map((v) => ({ verse: v.verse, text: clean(v.text) }));
  }
}

export async function getPassage(
  book: Book,
  chapter: number,
  start?: number,
  end?: number,
  translation: Translation = "web",
): Promise<Verse[]> {
  const verses = await getChapter(book, chapter, translation);
  if (!start) return verses;
  return verses.filter((v) => v.verse >= start && v.verse <= (end ?? start));
}

/** Fetch a reference string like "Psalm 34:18" for display (server-side). */
export async function getRefText(reference: string, translation: Translation = "web") {
  const ref = parseRef(reference);
  if (!ref) return null;
  try {
    const verses = await getPassage(ref.book, ref.chapter, ref.start, ref.end, translation);
    return {
      label: refLabel(ref),
      href: refHref(ref),
      verses,
      text: verses.map((v) => v.text).join(" "),
    };
  } catch {
    return { label: refLabel(ref), href: refHref(ref), verses: [] as Verse[], text: "" };
  }
}
