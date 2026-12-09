import { notFound } from "next/navigation";
import { getBook } from "@/lib/books";
import { asTranslation, getChapter } from "@/lib/bible";
import Reader from "@/components/Reader";

type Props = {
  params: Promise<{ book: string; chapter: string }>;
  searchParams: Promise<{ t?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { book: slug, chapter } = await params;
  const book = getBook(slug);
  return { title: book ? `${book.name} ${chapter} · Bible EQ` : "Bible EQ" };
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
      <div className="mx-auto max-w-xl pt-24 text-center">
        <h1 className="font-display text-5xl">
          {book.name} <i>{chapter}</i>
        </h1>
        <p className="label mt-4">Couldn&apos;t reach the text · refresh to try again</p>
      </div>
    );
  }

  return (
    <Reader
      bookSlug={book.slug}
      chapter={chapter}
      verses={verses}
      translation={translation}
    />
  );
}
