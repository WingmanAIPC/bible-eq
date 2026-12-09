import Link from "next/link";
import { notFound } from "next/navigation";
import { getRefText } from "@/lib/bible";
import { getFeeling } from "@/lib/feelings";
import CrisisNote from "@/components/CrisisNote";

// Rendered on first visit, then cached (avoids fetching ~80 passages at build time).
export const revalidate = 2592000;

export default async function FeelingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = getFeeling(slug);
  if (!f) notFound();
  const [story, ...verses] = await Promise.all([getRefText(f.story.ref), ...f.verses.map((v) => getRefText(v))]);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/feelings" className="text-sm text-muted hover:text-ink">← All feelings</Link>
      <p className="mt-4 text-sm text-muted">When I feel</p>
      <h1 className="font-serif text-4xl font-semibold">{f.label}</h1>
      <p className="mt-3 border-l-4 border-gold pl-4 font-serif text-lg italic">{f.truth}</p>

      <section className="mt-8">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-gold">What God says</h2>
        <div className="mt-3 space-y-3">
          {verses.map(
            (v) =>
              v && (
                <Link key={v.label} href={v.href} className="block rounded-2xl border border-line bg-card p-5 hover:border-gold">
                  <p className="font-serif text-[1.05rem] leading-relaxed">{v.text || "Tap to read."}</p>
                  <p className="mt-2 text-sm font-medium text-gold">{v.label}</p>
                </Link>
              ),
          )}
        </div>
      </section>

      <section className="mt-10 rounded-2xl border border-line bg-card p-6">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-gold">A story for this</h2>
        <h3 className="mt-1 font-serif text-2xl font-semibold">{f.story.title}</h3>
        <p className="mt-3 leading-relaxed">{f.story.summary}</p>
        {story && (
          <Link href={story.href} className="mt-4 inline-block rounded-full bg-gold px-4 py-2 text-sm text-paper">
            Read {story.label} →
          </Link>
        )}
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-line bg-card p-6">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-gold">One step today</h2>
          <p className="mt-2 leading-relaxed">{f.practice}</p>
        </section>
        <section className="rounded-2xl border border-line bg-card p-6">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-gold">Pray</h2>
          <p className="mt-2 font-serif italic leading-relaxed">{f.prayer}</p>
        </section>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-card p-5 text-sm">
        Want to talk it through?{" "}
        <Link href={`/ask?q=${encodeURIComponent(`I'm feeling ${f.label}. Can you help me see this through Scripture?`)}`} className="text-gold underline">
          Ask about it
        </Link>{" "}
        and describe what&apos;s going on.
      </div>
      <CrisisNote />
    </div>
  );
}
