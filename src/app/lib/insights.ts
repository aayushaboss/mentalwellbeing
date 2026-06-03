import type { Habit, HabitLog, Insight, PrimaryGoal } from "../store/types";
import { getHabitStreak, getTodayStatus } from "../store/selectors";
import { todayKey } from "./dates";

function insightId(): string {
  return `insight_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function generateInsights(
  habits: Habit[],
  logs: HabitLog[],
  primaryGoal: PrimaryGoal | null
): Insight[] {
  const active = habits.filter((h) => !h.archived);
  if (active.length === 0) return [];

  const insights: Insight[] = [];
  const today = todayKey();

  const movementHabits = active.filter((h) => h.focusArea === "movement");
  for (const h of movementHabits) {
    const streak = getHabitStreak(h.id, logs);
    if (streak >= 3) {
      insights.push({
        id: insightId(),
        type: "energy",
        title: "energy peak detected",
        body: `You're on a ${streak}-day streak with "${h.title}". Schedule key workouts when you feel strongest.`,
        habitIds: [h.id],
        actionLabel: "view habit",
        actionHabitId: h.id,
        createdAt: new Date().toISOString(),
        dismissed: false,
      });
      break;
    }
  }

  const hydration = active.find((h) => h.focusArea === "hydration");
  if (hydration) {
    const status = getTodayStatus(hydration.id, logs, today);
    if (status !== "done") {
      insights.push({
        id: insightId(),
        type: "nudge",
        title: "hydration reminder",
        body: "You haven't logged water yet today. Small sips add up to better energy.",
        habitIds: [hydration.id],
        actionLabel: "log water now",
        actionHabitId: hydration.id,
        createdAt: new Date().toISOString(),
        dismissed: false,
      });
    }
  }

  const doneToday = active.filter(
    (h) => getTodayStatus(h.id, logs, today) === "done"
  ).length;
  const rate = active.length > 0 ? doneToday / active.length : 0;

  if (rate >= 0.7) {
    insights.push({
      id: insightId(),
      type: "recovery",
      title: "recovery trending up",
      body: `You've completed ${doneToday} of ${active.length} habits today. Great sign of momentum.`,
      habitIds: active.map((h) => h.id),
      actionLabel: "see analytics",
      createdAt: new Date().toISOString(),
      dismissed: false,
    });
  } else if (primaryGoal === "recovery" && rate < 0.5) {
    insights.push({
      id: insightId(),
      type: "nudge",
      title: "gentle restart",
      body: "Pick one small habit to complete now—consistency beats perfection.",
      habitIds: active.slice(0, 1).map((h) => h.id),
      actionLabel: "complete one habit",
      actionHabitId: active[0]?.id,
      createdAt: new Date().toISOString(),
      dismissed: false,
    });
  }

  const topStreak = active
    .map((h) => ({ h, streak: getHabitStreak(h.id, logs) }))
    .sort((a, b) => b.streak - a.streak)[0];

  if (topStreak && topStreak.streak >= 5) {
    insights.push({
      id: insightId(),
      type: "streak",
      title: `${topStreak.streak} day streak`,
      body: `"${topStreak.h.title}" is on fire. Keep the chain going.`,
      habitIds: [topStreak.h.id],
      actionLabel: "share progress",
      actionHabitId: topStreak.h.id,
      createdAt: new Date().toISOString(),
      dismissed: false,
    });
  }

  return insights.slice(0, 4);
}
