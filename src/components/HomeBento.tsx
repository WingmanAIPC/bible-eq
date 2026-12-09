"use client";

import { ArrowUpRight, Flame } from "lucide-react";
import Link from "next/link";
import { DEFAULT_HABITS, STARTER_PLAN, type Habit } from "@/lib/habits";
import { parseRef, refHref } from "@/lib/refs";
import { KEYS, streak, todayKey, useLocal, type HabitLog, type ReadingLogItem } from "@/lib/store";
import Ring from "./Ring";

interface Props {
  votd: { text: string; label: string; href: string } | null;
}

export default function HomeBento({ votd }: Props) {
  const [log, , ready] = useLocal<HabitLog>(KEYS.habitLog, {});
  const [reading] = useLocal<ReadingLogItem[]>(KEYS.log, []);
  const [habits] = useLocal<Habit[]>(KEYS.habits, DEFAULT_HABITS);
  const [plan] = useLocal<number[]>(KEYS.plan, []);

  const done = (log[todayKey()] ?? []).filter((id) => habits.some((h) => h.id === id)).length;
  const days = streak(log);
  const last = reading[0];
  const nextIdx = STARTER_PLAN.findIndex((_, i) => !plan.includes(i));
  const next = nextIdx >= 0 ? STARTER_PLAN[nextIdx] : null;
  const nextRef = next ? parseRef(next.ref) : null;
  const n = (x: number) => (ready ? x.toLocaleString() : "·");

  return (
    <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {/* Verse of the day */}
      {votd && (
        <Link
          href={votd.href}
          className="group relative col-span-2 flex min-h-64 flex-col justify-between overflow-hidden rounded-3xl border border-line bg-surface p-6 md:row-span-2 md:p-8"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-ember/20 blur-3xl transition group-hover:bg-ember/30" />
          <p className="label">Today</p>
          <blockquote className="relative mt-6 font-serif text-2xl leading-snug md:text-[1.9rem]">{votd.text}</blockquote>
          <p className="mt-6 flex items-center gap-1 font-mono text-xs uppercase tracking-[0.14em] text-gold">
            {votd.label} <ArrowUpRight size={14} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </p>
        </Link>
      )}

      {/* Streak */}
      <Link href="/rhythm" className="flex aspect-square flex-col justify-between rounded-3xl bg-ember p-5 text-void transition hover:brightness-110">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[0.66rem] uppercase tracking-[0.14em]">Streak</span>
          <Flame size={16} strokeWidth={1.75} />
        </div>
        <div>
          <p className="font-display text-7xl italic leading-none">{n(days)}</p>
          <p className="mt-1 font-mono text-[0.66rem] uppercase tracking-[0.14em] opacity-70">{days === 1 ? "day" : "days"}</p>
        </div>
      </Link>

      {/* Today's rhythm */}
      <Link href="/rhythm" className="flex aspect-square flex-col items-center justify-center gap-2 rounded-3xl border border-line bg-surface p-4 transition hover:border-line-strong">
        <Ring value={ready ? done : 0} max={habits.length} size={112}>
          <div>
            <p className="font-display text-4xl italic leading-none">{n(done)}</p>
            <p className="font-mono text-[0.6rem] text-muted">/ {habits.length}</p>
          </div>
        </Ring>
        <p className="label">Rhythm</p>
      </Link>

      {/* Chapters read */}
      <div className="flex aspect-square flex-col justify-between rounded-3xl bg-bone p-5 text-void">
        <span className="font-mono text-[0.66rem] uppercase tracking-[0.14em] opacity-60">Chapters read</span>
        <p className="font-display text-7xl italic leading-none">{n(reading.length)}</p>
      </div>

      {/* Continue */}
      <Link
        href={last?.href ?? "/random"}
        prefetch={false}
        className="group flex aspect-square flex-col justify-between rounded-3xl border border-line bg-surface p-5 transition hover:border-line-strong"
      >
        <span className="label">{last ? "Continue" : "Begin"}</span>
        <div>
          <p className="font-display text-4xl leading-none">{last?.reference ?? "Anywhere"}</p>
          <ArrowUpRight size={18} className="mt-3 text-muted transition group-hover:text-ink" />
        </div>
      </Link>

      {/* The Story — 21 day starter path */}
      <Link
        href={nextRef ? refHref(nextRef) : "/rhythm#plan"}
        className="group col-span-2 flex flex-col gap-4 rounded-3xl border border-line bg-surface p-5 transition hover:border-line-strong md:col-span-4 md:flex-row md:items-center md:gap-8"
      >
        <div className="shrink-0">
          <p className="label">The Story · {ready ? Math.min(plan.length + 1, 21) : "·"}/21</p>
          <p className="mt-1 font-display text-3xl">{next ? next.title : "Complete"}</p>
        </div>
        <div className="flex flex-1 gap-1">
          {STARTER_PLAN.map((d, i) => (
            <span
              key={d.ref}
              title={d.title}
              className={`h-8 flex-1 rounded-sm transition ${
                plan.includes(i)
                  ? "bg-gradient-to-t from-ember to-gold"
                  : i === nextIdx
                    ? "bg-white/25 group-hover:bg-white/40"
                    : "bg-white/[0.06]"
              }`}
            />
          ))}
        </div>
        <span className="hidden font-mono text-xs uppercase tracking-[0.14em] text-gold md:block">{next?.ref}</span>
      </Link>
    </section>
  );
}
