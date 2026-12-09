"use client";

import Link from "next/link";
import { DEFAULT_HABITS, type Habit } from "@/lib/habits";
import { KEYS, streak, todayKey, useLocal, type HabitLog, type ReadingLogItem } from "@/lib/store";

export default function HomeProgress() {
  const [log, , ready] = useLocal<HabitLog>(KEYS.habitLog, {});
  const [reading] = useLocal<ReadingLogItem[]>(KEYS.log, []);
  const [habits] = useLocal<Habit[]>(KEYS.habits, DEFAULT_HABITS);
  const done = new Set(log[todayKey()] ?? []);
  const s = streak(log);
  const last = reading[0];

  return (
    <section className="rounded-2xl border border-line bg-card p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">Today</p>
          <p className="mt-1 font-serif text-2xl font-semibold">
            {ready ? `${done.size} of ${habits.length}` : "—"} <span className="text-base font-normal text-muted">habits</span>
          </p>
        </div>
        <div className="text-right">
          <p className="font-serif text-2xl font-semibold text-gold">{ready ? s : "—"}</p>
          <p className="text-xs text-muted">day streak</p>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-gold-soft">
        <div
          className="h-full rounded-full bg-gold transition-all"
          style={{ width: `${habits.length ? (done.size / habits.length) * 100 : 0}%` }}
        />
      </div>
      <div className="mt-4 flex flex-col gap-2 text-sm">
        <Link href="/rhythm" className="text-gold hover:underline">
          Check in on your daily rhythm →
        </Link>
        {last && (
          <Link href={last.href} className="text-muted hover:text-ink">
            Continue: <span className="font-medium text-ink">{last.reference}</span>
          </Link>
        )}
      </div>
    </section>
  );
}
