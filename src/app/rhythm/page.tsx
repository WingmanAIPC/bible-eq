"use client";

import {
  ArrowUpRight,
  BookOpen,
  Check,
  Circle,
  Footprints,
  HandHeart,
  Moon,
  Pencil,
  PhoneOff,
  Plus,
  Sparkles,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import Ring from "@/components/Ring";
import { DEFAULT_HABITS, STARTER_PLAN, type Habit } from "@/lib/habits";
import { parseRef, refHref } from "@/lib/refs";
import { KEYS, streak, todayKey, uid, useLocal, type HabitLog } from "@/lib/store";

const ICONS: Record<string, LucideIcon> = {
  scripture: BookOpen,
  pray: HandHeart,
  gratitude: Sparkles,
  body: Footprints,
  people: Users,
  phone: PhoneOff,
  sleep: Moon,
};

export default function RhythmPage() {
  const [habits, setHabits] = useLocal<Habit[]>(KEYS.habits, DEFAULT_HABITS);
  const [log, setLog, ready] = useLocal<HabitLog>(KEYS.habitLog, {});
  const [plan, setPlan] = useLocal<number[]>(KEYS.plan, []);
  const [newHabit, setNewHabit] = useState("");
  const [editing, setEditing] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);

  const today = todayKey();
  const done = new Set(log[today] ?? []);
  const doneCount = habits.filter((h) => done.has(h.id)).length;
  const toggle = (id: string) =>
    setLog((l) => {
      const s = new Set(l[today] ?? []);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      return { ...l, [today]: [...s] };
    });

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return todayKey(d);
  });

  const nextDay = STARTER_PLAN.findIndex((_, i) => !plan.includes(i));
  const shown = picked ?? (nextDay >= 0 ? nextDay : STARTER_PLAN.length - 1);
  const day = STARTER_PLAN[shown];
  const dayRef = parseRef(day.ref);

  return (
    <div className="mx-auto max-w-4xl pt-10 sm:pt-16">
      {/* Today */}
      <section className="flex flex-col items-center gap-8 sm:flex-row sm:justify-center sm:gap-16">
        <Ring value={ready ? doneCount : 0} max={habits.length} size={210} stroke={9}>
          <div>
            <p className="font-display text-7xl italic leading-none">{ready ? doneCount : "·"}</p>
            <p className="label mt-1">of {habits.length} today</p>
          </div>
        </Ring>
        <div className="text-center sm:text-left">
          <p className="label">Streak</p>
          <p className="glory-text font-display text-[7rem] italic leading-none">{ready ? streak(log) : "·"}</p>
          <p className="label">days</p>
        </div>
      </section>

      {/* Habits */}
      <section className="mt-16">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-3xl">
            Daily <i>rhythm</i>
          </h2>
          <button
            onClick={() => setEditing((e) => !e)}
            aria-label={editing ? "Done editing" : "Edit habits"}
            className={`grid h-9 w-9 place-items-center rounded-full border transition ${
              editing ? "border-gold text-gold" : "border-line text-muted hover:text-ink"
            }`}
          >
            {editing ? <Check size={15} /> : <Pencil size={14} />}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {habits.map((h) => {
            const Icon = ICONS[h.id] ?? Circle;
            const on = done.has(h.id);
            return (
              <div key={h.id} className="relative">
                <button
                  onClick={() => !editing && toggle(h.id)}
                  className={`flex aspect-square w-full flex-col justify-between rounded-3xl p-5 text-left transition duration-300 ${
                    on
                      ? "bg-gradient-to-br from-gold via-ember to-[#c2410c] text-void shadow-[0_10px_50px_-15px_rgba(255,91,38,0.7)]"
                      : "border border-line bg-surface text-ink hover:border-line-strong"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <Icon size={20} strokeWidth={1.5} />
                    {on && <Check size={16} />}
                  </div>
                  <div>
                    <p className="font-serif text-lg leading-tight">{h.label}</p>
                    <div className="mt-3 flex gap-1">
                      {week.map((k) => (
                        <span
                          key={k}
                          className={`h-1.5 flex-1 rounded-full ${
                            log[k]?.includes(h.id) ? (on ? "bg-void/70" : "bg-ember") : on ? "bg-void/15" : "bg-white/10"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </button>
                {editing && (
                  <button
                    onClick={() => setHabits((x) => x.filter((y) => y.id !== h.id))}
                    aria-label={`Remove ${h.label}`}
                    className="absolute -right-1.5 -top-1.5 grid h-7 w-7 place-items-center rounded-full bg-raised text-muted ring-1 ring-line hover:text-ink"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            );
          })}
          {editing && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newHabit.trim()) return;
                setHabits((x) => [...x, { id: uid(), label: newHabit.trim(), why: "" }]);
                setNewHabit("");
              }}
              className="flex aspect-square flex-col justify-between rounded-3xl border border-dashed border-line-strong p-5"
            >
              <Plus size={20} strokeWidth={1.5} className="text-muted" />
              <input
                autoFocus
                value={newHabit}
                onChange={(e) => setNewHabit(e.target.value)}
                placeholder="New habit"
                className="w-full bg-transparent font-serif text-lg outline-none placeholder:text-faint"
              />
            </form>
          )}
        </div>
      </section>

      {/* The Story: 21 days */}
      <section id="plan" className="mt-20 scroll-mt-24">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl">
            The <i>Story</i>
          </h2>
          <p className="label">{ready ? plan.length : "·"} / 21</p>
        </div>

        <div className="mt-6 grid grid-cols-7 gap-2 sm:gap-3">
          {STARTER_PLAN.map((d, i) => {
            const isDone = plan.includes(i);
            return (
              <button
                key={d.ref}
                onClick={() => setPicked(i)}
                title={d.title}
                className={`grid aspect-square place-items-center rounded-full font-mono text-xs transition ${
                  isDone
                    ? "bg-gradient-to-br from-gold to-ember text-void"
                    : i === nextDay
                      ? "border border-gold text-gold shadow-[0_0_30px_-6px_rgba(240,195,122,0.6)]"
                      : "border border-line text-faint hover:text-ink"
                } ${shown === i ? "ring-2 ring-ink/70 ring-offset-2 ring-offset-void" : ""}`}
              >
                {isDone ? <Check size={14} /> : i + 1}
              </button>
            );
          })}
        </div>

        <div key={shown} className="rise mt-6 rounded-3xl border border-line bg-surface p-6 sm:p-8">
          <p className="label">
            Day {shown + 1} · {day.ref}
          </p>
          <h3 className="mt-2 font-display text-5xl">{day.title}</h3>
          <p className="mt-3 font-serif text-xl italic text-muted">{day.why}</p>
          <div className="mt-6 flex items-center gap-2">
            {dayRef && (
              <Link
                href={refHref(dayRef)}
                className="flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-void transition hover:bg-gold"
              >
                Read <ArrowUpRight size={13} />
              </Link>
            )}
            <button
              onClick={() => setPlan((p) => (p.includes(shown) ? p.filter((x) => x !== shown) : [...p, shown]))}
              className={`flex items-center gap-1.5 rounded-full border px-5 py-2.5 font-mono text-xs uppercase tracking-widest transition ${
                plan.includes(shown) ? "border-gold text-gold" : "border-line text-muted hover:text-ink"
              }`}
            >
              <Check size={13} /> {plan.includes(shown) ? "Done" : "Mark done"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
