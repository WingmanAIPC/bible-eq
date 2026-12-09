"use client";

import Link from "next/link";
import { useState } from "react";
import { DEFAULT_HABITS, STARTER_PLAN, type Habit } from "@/lib/habits";
import { parseRef, refHref } from "@/lib/refs";
import { KEYS, streak, todayKey, uid, useLocal, type HabitLog } from "@/lib/store";

export default function RhythmPage() {
  const [habits, setHabits] = useLocal<Habit[]>(KEYS.habits, DEFAULT_HABITS);
  const [log, setLog, ready] = useLocal<HabitLog>(KEYS.habitLog, {});
  const [plan, setPlan] = useLocal<number[]>(KEYS.plan, []);
  const [newHabit, setNewHabit] = useState("");
  const [editing, setEditing] = useState(false);

  const today = todayKey();
  const done = new Set(log[today] ?? []);
  const toggle = (id: string) =>
    setLog((l) => {
      const s = new Set(l[today] ?? []);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      return { ...l, [today]: [...s] };
    });

  // Last 7 days
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { key: todayKey(d), label: d.toLocaleDateString(undefined, { weekday: "narrow" }) };
  });

  const nextPlanDay = STARTER_PLAN.findIndex((_, i) => !plan.includes(i));

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <section>
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-serif text-3xl font-semibold">Daily rhythm</h1>
            <p className="mt-1 text-muted">Small, faithful habits—repeated—shape a man. Check them off as you go.</p>
          </div>
          <div className="text-right">
            <p className="font-serif text-3xl font-semibold text-gold">{ready ? streak(log) : "—"}</p>
            <p className="text-xs text-muted">day streak</p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-line bg-card">
          {habits.map((h) => {
            const ref = parseRef(h.why);
            return (
              <div key={h.id} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0">
                <button
                  onClick={() => toggle(h.id)}
                  aria-label={`Mark ${h.label}`}
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border text-sm transition ${
                    done.has(h.id) ? "border-gold bg-gold text-paper" : "border-line hover:border-gold"
                  }`}
                >
                  {done.has(h.id) ? "✓" : ""}
                </button>
                <span className={`flex-1 ${done.has(h.id) ? "text-muted line-through" : ""}`}>{h.label}</span>
                {ref && (
                  <Link href={refHref(ref)} className="text-xs text-gold hover:underline">
                    {h.why}
                  </Link>
                )}
                {editing && (
                  <button onClick={() => setHabits((x) => x.filter((y) => y.id !== h.id))} className="text-xs text-muted hover:text-ink">
                    Remove
                  </button>
                )}
                <div className="hidden gap-1 sm:flex">
                  {week.map((d) => (
                    <span
                      key={d.key}
                      title={d.key}
                      className={`h-3 w-3 rounded-sm ${log[d.key]?.includes(h.id) ? "bg-gold" : "bg-gold-soft"}`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {editing && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newHabit.trim()) return;
                setHabits((x) => [...x, { id: uid(), label: newHabit.trim(), why: "" }]);
                setNewHabit("");
              }}
              className="flex flex-1 gap-2"
            >
              <input
                value={newHabit}
                onChange={(e) => setNewHabit(e.target.value)}
                placeholder="Add a habit…"
                className="flex-1 rounded-lg border border-line bg-card px-3 py-1.5 text-sm outline-none focus:border-gold"
              />
              <button className="rounded-lg bg-gold px-3 text-sm text-paper">Add</button>
            </form>
          )}
          <button onClick={() => setEditing((e) => !e)} className="text-sm text-muted hover:text-ink">
            {editing ? "Done editing" : "Edit habits"}
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">“Read Scripture” checks itself off when you open a chapter.</p>
      </section>

      <section id="plan" className="scroll-mt-24">
        <h2 className="font-serif text-2xl font-semibold">Start here: the whole story in 21 days</h2>
        <p className="mt-1 text-muted">
          If you&apos;re new, this is the backbone of the Bible—creation to new creation. One chapter a day. Use the study
          tools on each one.
        </p>
        <p className="mt-2 text-sm">
          <span className="font-semibold text-gold">{plan.length}</span>
          <span className="text-muted"> / {STARTER_PLAN.length} complete</span>
        </p>
        <ol className="mt-4 space-y-2">
          {STARTER_PLAN.map((d, i) => {
            const ref = parseRef(d.ref);
            const isDone = plan.includes(i);
            const isNext = i === nextPlanDay;
            return (
              <li
                key={d.ref}
                className={`flex items-center gap-3 rounded-xl border bg-card px-4 py-3 ${isNext ? "border-gold" : "border-line"}`}
              >
                <button
                  onClick={() => setPlan((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))}
                  aria-label={`Mark day ${i + 1} complete`}
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs ${
                    isDone ? "border-gold bg-gold text-paper" : "border-line"
                  }`}
                >
                  {isDone ? "✓" : i + 1}
                </button>
                <div className="flex-1">
                  <p className="font-medium">
                    {d.title} <span className="font-normal text-muted">· {d.ref}</span>
                  </p>
                  <p className="text-sm text-muted">{d.why}</p>
                </div>
                {ref && (
                  <Link
                    href={refHref(ref)}
                    className={`shrink-0 rounded-full px-3 py-1 text-sm ${isNext ? "bg-gold text-paper" : "text-gold hover:bg-gold-soft"}`}
                  >
                    Read
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
