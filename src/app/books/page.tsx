import Library from "@/components/Library";
import ReadingHistory from "@/components/ReadingHistory";

export const metadata = { title: "Library · Bible EQ" };

export default function BooksPage() {
  return (
    <div className="pt-10 sm:pt-16">
      <div className="text-center">
        <p className="label">66 books · one story</p>
        <h1 className="mt-3 font-display text-6xl sm:text-8xl">
          The <i>Library</i>
        </h1>
      </div>
      <ReadingHistory />
      <Library />
    </div>
  );
}
