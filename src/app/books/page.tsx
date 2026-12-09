import Link from "next/link";
import { BOOKS, SECTIONS } from "@/lib/books";
import PassageSearch from "@/components/PassageSearch";

export const metadata = { title: "Books of the Bible — Bible EQ" };

export default function BooksPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl font-semibold">The Library</h1>
      <p className="mt-1 max-w-2xl text-muted">
        The Bible is 66 books written over ~1,500 years, telling one story. Pick a book, or jump straight to a passage.
      </p>
      <div className="mt-5 max-w-md">
        <PassageSearch />
      </div>

      {(["OT", "NT"] as const).map((t) => (
        <section key={t} className="mt-10">
          <h2 className="font-serif text-2xl">{t === "OT" ? "Old Testament" : "New Testament"}</h2>
          <p className="text-sm text-muted">
            {t === "OT"
              ? "God's creation, His covenant people, and the promises that point toward a coming Savior."
              : "Jesus arrives, dies, and rises—then His church carries the good news to the world."}
          </p>
          {SECTIONS.filter((s) => BOOKS.some((b) => b.section === s && b.testament === t)).map((s) => (
            <div key={s} className="mt-6">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-gold">{s}</h3>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {BOOKS.filter((b) => b.section === s && b.testament === t).map((b) => (
                  <Link
                    key={b.id}
                    href={`/read/${b.slug}/1`}
                    className="group rounded-xl border border-line bg-card p-3 transition hover:border-gold"
                  >
                    <div className="flex items-baseline justify-between">
                      <span className="font-serif text-lg font-semibold group-hover:text-gold">{b.name}</span>
                      <span className="text-xs text-muted">{b.chapters} ch</span>
                    </div>
                    <p className="mt-0.5 text-sm leading-snug text-muted">{b.theme}</p>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
