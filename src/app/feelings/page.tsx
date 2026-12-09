import Link from "next/link";
import { FEELINGS } from "@/lib/feelings";
import CrisisNote from "@/components/CrisisNote";

export const metadata = { title: "Help for… — Bible EQ" };

export default function FeelingsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-serif text-3xl font-semibold">Where are you right now?</h1>
      <p className="mt-1 text-muted">
        The Bible is full of people who felt exactly what you feel. Pick what&apos;s closest—you&apos;ll get Scripture, a
        story, a small step, and a prayer.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {FEELINGS.map((f) => (
          <Link key={f.slug} href={`/feelings/${f.slug}`} className="group rounded-2xl border border-line bg-card p-4 hover:border-gold">
            <p className="text-sm text-muted">I feel</p>
            <p className="font-serif text-xl font-semibold group-hover:text-gold">{f.label}</p>
            <p className="mt-1 text-sm text-muted">{f.story.title}</p>
          </Link>
        ))}
      </div>
      <div className="mt-6 rounded-2xl border border-line bg-card p-4 text-sm">
        Something else? <Link href="/ask" className="text-gold underline">Describe it in your own words</Link> and get
        guidance from Scripture.
      </div>
      <CrisisNote />
    </div>
  );
}
