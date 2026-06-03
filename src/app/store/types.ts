export type PrimaryGoal = "energy" | "recovery" | "consistency";

export type FocusArea =
  | "sleep"
  | "movement"
  | "nutrition"
  | "mindfulness"
  | "hydration";

export type HabitSchedule = "daily" | "weekdays" | "custom";

export type LogStatus = "done" | "skipped" | "snoozed";

export type InsightType = "streak" | "nudge" | "recovery" | "energy";

export type BookmarkRefType = "insight" | "habit" | "summary";

export interface UserProfile {
  id: string;
  displayName: string;
  primaryGoal: PrimaryGoal | null;
  focusAreas: FocusArea[];
  weeklyCommitmentDays: number | null;
  onboardingCompletedAt: string | null;
}

export interface Habit {
  id: string;
  title: string;
  schedule: HabitSchedule;
  timeLabel: string;
  focusArea: FocusArea;
  icon: string;
  createdAt: string;
  archived: boolean;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
  status: LogStatus;
  note?: string;
  completedAt?: string;
  skipReason?: string;
}

export interface Insight {
  id: string;
  type: InsightType;
  title: string;
  body: string;
  habitIds: string[];
  actionLabel: string;
  actionHabitId?: string;
  createdAt: string;
  dismissed: boolean;
}

export interface Bookmark {
  id: string;
  refType: BookmarkRefType;
  refId: string;
  title: string;
  subtitle: string;
  savedAt: string;
}

export interface OnboardingDraft {
  displayName: string;
  primaryGoal: PrimaryGoal | null;
  focusAreas: FocusArea[];
  selectedHabitIds: string[];
  pendingHabits: Omit<Habit, "id" | "createdAt" | "archived">[];
}
