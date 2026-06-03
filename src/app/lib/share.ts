import {
  computeWellnessScore,
  getDailyCompletionRate,
  getGlobalStreak,
} from "../store/selectors";
import type { Habit, HabitLog, UserProfile } from "../store/types";

export function buildShareText(
  profile: UserProfile,
  habits: Habit[],
  logs: HabitLog[]
): string {
  const { score } = computeWellnessScore(habits, logs);
  const streak = getGlobalStreak(habits, logs);
  const active = habits.filter((h) => !h.archived);
  const done = Math.round(getDailyCompletionRate(habits, logs) * active.length);
  const name = profile.displayName || "me";

  return `Vital — ${name}'s wellness update\n${streak} day streak · ${score}% wellness · ${done}/${active.length} habits today\nBuilt with Vital wellness tracker`;
}

export async function shareProgress(
  profile: UserProfile,
  habits: Habit[],
  logs: HabitLog[]
): Promise<"shared" | "copied" | "failed"> {
  const text = buildShareText(profile, habits, logs);

  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({
        title: "My Vital wellness progress",
        text,
      });
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "failed";
    }
  }

  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
