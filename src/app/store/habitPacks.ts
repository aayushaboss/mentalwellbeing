import type { FocusArea, Habit, PrimaryGoal } from "./types";

export interface HabitTemplate {
  key: string;
  title: string;
  timeLabel: string;
  focusArea: FocusArea;
  icon: string;
  goals: PrimaryGoal[];
  areas: FocusArea[];
}

export const HABIT_TEMPLATES: HabitTemplate[] = [
  {
    key: "meditation",
    title: "morning meditation",
    timeLabel: "10 min",
    focusArea: "mindfulness",
    icon: "self_improvement",
    goals: ["consistency", "recovery"],
    areas: ["mindfulness"],
  },
  {
    key: "water",
    title: "drink 8 glasses of water",
    timeLabel: "throughout day",
    focusArea: "hydration",
    icon: "water_drop",
    goals: ["energy", "consistency"],
    areas: ["hydration", "nutrition"],
  },
  {
    key: "exercise",
    title: "30 min exercise",
    timeLabel: "30 min",
    focusArea: "movement",
    icon: "directions_run",
    goals: ["energy", "consistency"],
    areas: ["movement"],
  },
  {
    key: "healthy_meals",
    title: "healthy meals",
    timeLabel: "3 meals",
    focusArea: "nutrition",
    icon: "restaurant",
    goals: ["energy", "recovery"],
    areas: ["nutrition"],
  },
  {
    key: "evening_walk",
    title: "evening walk",
    timeLabel: "6:00 pm",
    focusArea: "movement",
    icon: "directions_walk",
    goals: ["recovery", "consistency"],
    areas: ["movement", "mindfulness"],
  },
  {
    key: "sleep",
    title: "sleep by 11 pm",
    timeLabel: "night routine",
    focusArea: "sleep",
    icon: "bedtime",
    goals: ["recovery", "consistency"],
    areas: ["sleep"],
  },
  {
    key: "journal",
    title: "evening journal",
    timeLabel: "10 min",
    focusArea: "mindfulness",
    icon: "edit_note",
    goals: ["recovery", "consistency"],
    areas: ["mindfulness"],
  },
  {
    key: "stretch",
    title: "morning stretch",
    timeLabel: "5 min",
    focusArea: "movement",
    icon: "fitness_center",
    goals: ["energy", "recovery"],
    areas: ["movement"],
  },
];

export function getSuggestedTemplates(
  goal: PrimaryGoal | null,
  areas: FocusArea[]
): HabitTemplate[] {
  const scored = HABIT_TEMPLATES.map((t) => {
    let score = 0;
    if (goal && t.goals.includes(goal)) score += 2;
    score += t.areas.filter((a) => areas.includes(a)).length;
    return { t, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const picked = scored.filter((s) => s.score > 0).map((s) => s.t);
  const fallback = HABIT_TEMPLATES.slice(0, 5);
  const merged = [...picked, ...fallback];
  const seen = new Set<string>();
  return merged.filter((t) => {
    if (seen.has(t.key)) return false;
    seen.add(t.key);
    return true;
  }).slice(0, 6);
}

export function templateToHabit(
  template: HabitTemplate,
  id: string
): Habit {
  return {
    id,
    title: template.title,
    schedule: "daily",
    timeLabel: template.timeLabel,
    focusArea: template.focusArea,
    icon: template.icon,
    createdAt: new Date().toISOString(),
    archived: false,
  };
}

export const GOAL_LABELS: Record<PrimaryGoal, string> = {
  energy: "Boost energy",
  recovery: "Improve recovery",
  consistency: "Build consistency",
};

export const FOCUS_LABELS: Record<FocusArea, string> = {
  sleep: "Sleep",
  movement: "Movement",
  nutrition: "Nutrition",
  mindfulness: "Mindfulness",
  hydration: "Hydration",
};
