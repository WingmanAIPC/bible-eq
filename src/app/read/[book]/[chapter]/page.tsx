import { notFound } from "next/navigation";
import { getBook } from "@/lib/books";
import { asTranslation, getChapter, TRANSLATIONS } from "@/lib/bible";
import Reader from "@/components/Reader";

type Props = {
  params: Promise<{ book: string; chapter: string }>;
  searchParams: Promise<{ t?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { book: slug, chapter } = await params;
  const book = getBook(slug);
  return { title: book ? `${book.name} ${chapter} — Bible EQ` : "Bible EQ" };
}

export default async function ReadPage({ params, searchParams }: Props) {
  const { book: slug, chapter: ch } = await params;
  const { t } = await searchParams;
  const book = getBook(slug);
  const chapter = Number(ch);
  if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) notFound();

  const translation = asTranslation(t);
  let verses;
  try {
    verses = await getChapter(book, chapter, translation);
  } catch {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-line bg-card p-8 text-center">
        <h1 className="font-serif text-2xl">Couldn&apos;t load {book.name} {chapter}</h1>
        <p className="mt-2 text-muted">The Bible text service didn&apos;t respond. Check your connection and refresh.</p>
      </div>
    );
  }

  return (
    <Reader
      bookSlug={book.slug}
      chapter={chapter}
      verses={verses}
      translation={translation}
      translationName={TRANSLATIONS[translation]}
    />
  );
}
