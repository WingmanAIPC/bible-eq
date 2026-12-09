import { BOOKS, findBook, type Book } from "./books";

export interface Ref {
  book: Book;
  chapter: number;
  start?: number;
  end?: number;
}

// Every book name plus common alternates, longest first so "1 John" wins over "John".
const NAMES = [
  ...BOOKS.map((b) => b.name),
  "Psalm",
  "Song of Songs",
].sort((a, b) => b.length - a.length);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+");

// e.g. "Romans 8", "Romans 8:28", "Romans 8:28-39", "1 Kings 19:4–8"
const REF_SOURCE = `\\b(${NAMES.map(escape).join("|")})\\s+(\\d{1,3})(?::(\\d{1,3})(?:\\s*[-–]\\s*(\\d{1,3}))?)?\\b`;
// Case-sensitive for linking prose (avoids "job 2" false positives); case-insensitive for typed searches.
export const REF_PATTERN = new RegExp(REF_SOURCE, "g");
const REF_PATTERN_I = new RegExp(REF_SOURCE, "gi");

export function parseRef(text: string): Ref | null {
  REF_PATTERN_I.lastIndex = 0;
  const m = REF_PATTERN_I.exec(text.trim());
  if (!m) return null;
  return toRef(m);
}

/** Only when the whole text is a reference ("john 3:16"), not a sentence that mentions one. */
export function exactRef(text: string): Ref | null {
  const m = new RegExp(`^${REF_SOURCE}$`, "i").exec(text.trim().replace(/[.!?]+$/, ""));
  return m ? toRef(m) : null;
}

function toRef(m: RegExpExecArray): Ref | null {
  const book = findBook(m[1]);
  if (!book) return null;
  const chapter = Number(m[2]);
  if (chapter < 1 || chapter > book.chapters) return null;
  const start = m[3] ? Number(m[3]) : undefined;
  const end = m[4] ? Number(m[4]) : start;
  return { book, chapter, start, end };
}

export function refHref(r: Ref) {
  return `/read/${r.book.slug}/${r.chapter}${r.start ? `?v=${r.start}-${r.end ?? r.start}#v${r.start}` : ""}`;
}

export function refLabel(r: Ref) {
  const name = r.book.slug === "psalms" ? "Psalm" : r.book.name;
  if (!r.start) return `${name} ${r.chapter}`;
  return `${name} ${r.chapter}:${r.start}${r.end && r.end !== r.start ? `–${r.end}` : ""}`;
}

/**
 * Turn every Scripture reference inside markdown into a link to the reader,
 * skipping text that is already inside a markdown link.
 */
export function linkifyRefs(markdown: string): string {
  return markdown
    .split(/(\[[^\]]*\]\([^)]*\))/g)
    .map((part, i) => {
      if (i % 2 === 1) return part; // existing link
      return part.replace(REF_PATTERN, (...args) => {
        const m = args.slice(0, 5) as unknown as RegExpExecArray;
        const ref = toRef(m);
        return ref ? `[${m[0]}](${refHref(ref)})` : m[0];
      });
    })
    .join("");
}
