import { format, subDays, parseISO, isValid } from "date-fns";
import type { Habit, HabitLog, LogStatus } from "./types";
import { todayKey, lastNDays } from "../lib/dates";

export function getLogForDate(
  habitId: string,
  logs: HabitLog[],
  date: string
): HabitLog | undefined {
  return logs.find((l) => l.habitId === habitId && l.date === date);
}

export function getTodayStatus(
  habitId: string,
  logs: HabitLog[],
  date = todayKey()
): LogStatus | null {
  return getLogForDate(habitId, logs, date)?.status ?? null;
}

export function getHabitStreak(habitId: string, logs: HabitLog[]): number {
  let streak = 0;
  let d = new Date();
  for (let i = 0; i < 365; i++) {
    const key = format(d, "yyyy-MM-dd");
    const log = getLogForDate(habitId, logs, key);
    if (log?.status === "done") {
      streak++;
      d = subDays(d, 1);
    } else if (i === 0) {
      d = subDays(d, 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getGlobalStreak(habits: Habit[], logs: HabitLog[]): number {
  const active = habits.filter((h) => !h.archived);
  if (active.length === 0) return 0;

  let streak = 0;
  let d = new Date();
  for (let i = 0; i < 365; i++) {
    const key = format(d, "yyyy-MM-dd");
    const allDone = active.every(
      (h) => getLogForDate(h.id, logs, key)?.status === "done"
    );
    const anyDone = active.some(
      (h) => getLogForDate(h.id, logs, key)?.status === "done"
    );

    if (allDone && active.length > 0) {
      streak++;
      d = subDays(d, 1);
    } else if (i === 0 && anyDone) {
      d = subDays(d, 1);
    } else if (i === 0) {
      d = subDays(d, 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getDailyCompletionRate(
  habits: Habit[],
  logs: HabitLog[],
  date = todayKey()
): number {
  const active = habits.filter((h) => !h.archived);
  if (active.length === 0) return 0;
  const done = active.filter(
    (h) => getTodayStatus(h.id, logs, date) === "done"
  ).length;
  return done / active.length;
}

export function computeWellnessScore(
  habits: Habit[],
  logs: HabitLog[]
): { score: number; label: string } {
  const active = habits.filter((h) => !h.archived);
  if (active.length === 0) return { score: 0, label: "start your journey" };

  const todayRate = getDailyCompletionRate(habits, logs) * 100;
  const avgStreak =
    active.reduce((sum, h) => sum + getHabitStreak(h.id, logs), 0) /
    active.length;
  const streakBonus = Math.min(30, avgStreak * 3);
  const score = Math.round(Math.min(100, todayRate * 0.7 + streakBonus));

  let label = "building momentum";
  if (score >= 85) label = "excellent recovery";
  else if (score >= 70) label = "strong progress";
  else if (score >= 50) label = "keep going";

  return { score, label };
}

export function getWeeklyCompletionByDay(
  habits: Habit[],
  logs: HabitLog[]
): { day: string; rate: number; height: number }[] {
  const active = habits.filter((h) => !h.archived);
  const days = lastNDays(7);
  const labels = ["S", "M", "T", "W", "T", "F", "S"];

  return days.map((dateKey, i) => {
    const d = parseISO(dateKey);
    const dayLabel = isValid(d) ? format(d, "EEEEE") : labels[i % 7];
    const rate =
      active.length === 0
        ? 0
        : active.filter((h) => getTodayStatus(h.id, logs, dateKey) === "done")
            .length / active.length;
    return {
      day: dayLabel,
      rate,
      height: Math.max(15, Math.round(rate * 100)),
    };
  });
}

export function getWeekSummary(habits: Habit[], logs: HabitLog[]) {
  const active = habits.filter((h) => !h.archived);
  const days = lastNDays(7);
  let totalSlots = 0;
  let completed = 0;

  for (const dateKey of days) {
    for (const h of active) {
      totalSlots++;
      if (getTodayStatus(h.id, logs, dateKey) === "done") completed++;
    }
  }

  const rate = totalSlots > 0 ? Math.round((completed / totalSlots) * 100) : 0;
  return { completed, totalSlots, rate };
}

export function getSnoozedHabits(
  habits: Habit[],
  logs: HabitLog[],
  date = todayKey()
): Habit[] {
  return habits.filter(
    (h) =>
      !h.archived && getTodayStatus(h.id, logs, date) === "snoozed"
  );
}

export function getPendingHabits(
  habits: Habit[],
  logs: HabitLog[],
  date = todayKey()
): Habit[] {
  return habits.filter((h) => {
    if (h.archived) return false;
    const s = getTodayStatus(h.id, logs, date);
    return s === null || s === "snoozed";
  });
}

export function getDoneHabits(
  habits: Habit[],
  logs: HabitLog[],
  date = todayKey()
): Habit[] {
  return habits.filter(
    (h) => !h.archived && getTodayStatus(h.id, logs, date) === "done"
  );
}

export function isBookmarked(
  bookmarks: { refType: string; refId: string }[],
  refType: string,
  refId: string
): boolean {
  return bookmarks.some((b) => b.refType === refType && b.refId === refId);
}
