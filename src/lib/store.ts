"use client";

import { useCallback, useEffect, useState } from "react";

// Everything personal (journal, habits, saved verses) stays in this browser's localStorage.

export interface JournalEntry {
  id: string;
  date: string; // ISO
  reference?: string;
  prompt?: string;
  body: string;
  refs?: string[]; // passages the app answered with, e.g. "Psalm 34:17–18"
  word?: string; // the short reply that came with them
}

export interface SavedVerse {
  id: string; // "romans/8/28"
  reference: string;
  text: string;
  href: string;
  date: string;
}

export interface ReadingLogItem {
  reference: string;
  href: string;
  date: string; // ISO
}

export type HabitLog = Record<string, string[]>; // "2026-12-09" -> habit ids done

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("local-store", { detail: key }));
  } catch {
    /* storage full or blocked */
  }
};

/** useState backed by localStorage, synced across components and tabs. */
export function useLocal<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setValue(read(key, fallback));
    setReady(true);
    const sync = (e: Event) => {
      const k = e instanceof StorageEvent ? e.key : (e as CustomEvent).detail;
      if (k === key) setValue(read(key, fallback));
    };
    window.addEventListener("storage", sync);
    window.addEventListener("local-store", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("local-store", sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (p: T) => T)(read(key, fallback)) : next;
      setValue(resolved);
      write(key, resolved);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return [value, update, ready] as const;
}

export const KEYS = {
  journal: "beq.journal",
  saved: "beq.saved",
  log: "beq.readingLog",
  habits: "beq.habits",
  habitLog: "beq.habitLog",
  plan: "beq.planProgress",
  translation: "beq.translation",
};

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/** Mark a habit done for today (used when a chapter is read). */
export function markHabitToday(habitId: string) {
  const log = read<HabitLog>(KEYS.habitLog, {});
  const k = todayKey();
  const set = new Set(log[k] ?? []);
  if (set.has(habitId)) return;
  set.add(habitId);
  write(KEYS.habitLog, { ...log, [k]: [...set] });
}

export function logReading(item: Omit<ReadingLogItem, "date">) {
  const log = read<ReadingLogItem[]>(KEYS.log, []);
  const filtered = log.filter((l) => l.href !== item.href);
  write(KEYS.log, [{ ...item, date: new Date().toISOString() }, ...filtered].slice(0, 200));
  markHabitToday("scripture");
}

/** Consecutive days (ending today or yesterday) where any habit was done. */
export function streak(log: HabitLog): number {
  let n = 0;
  const d = new Date();
  if (!log[todayKey(d)]?.length) d.setDate(d.getDate() - 1);
  while (log[todayKey(d)]?.length) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
