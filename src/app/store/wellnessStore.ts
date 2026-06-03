import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Bookmark,
  BookmarkRefType,
  FocusArea,
  Habit,
  HabitLog,
  Insight,
  LogStatus,
  OnboardingDraft,
  PrimaryGoal,
  UserProfile,
} from "./types";
import { getSuggestedTemplates, templateToHabit } from "./habitPacks";
import { generateInsights } from "../lib/insights";
import { todayKey } from "../lib/dates";

const STORAGE_VERSION = 1;

function uid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

const defaultProfile: UserProfile = {
  id: "user_1",
  displayName: "alex",
  primaryGoal: null,
  focusAreas: [],
  weeklyCommitmentDays: null,
  onboardingCompletedAt: null,
};

const defaultDraft: OnboardingDraft = {
  displayName: "",
  primaryGoal: null,
  focusAreas: [],
  selectedHabitIds: [],
  pendingHabits: [],
};

interface WellnessState {
  profile: UserProfile;
  habits: Habit[];
  logs: HabitLog[];
  insights: Insight[];
  bookmarks: Bookmark[];
  onboardingDraft: OnboardingDraft;
  onboardingStep: number;

  setOnboardingStep: (step: number) => void;
  setDraftName: (name: string) => void;
  setDraftGoal: (goal: PrimaryGoal) => void;
  toggleDraftFocus: (area: FocusArea) => void;
  initDraftHabits: () => void;
  toggleDraftHabit: (templateKey: string) => void;
  addCustomDraftHabit: (title: string) => void;
  completeOnboarding: (firstHabitId?: string) => void;
  skipOnboarding: () => void;

  setDisplayName: (name: string) => void;
  setWeeklyCommitment: (days: number | null) => void;

  addHabit: (habit: Omit<Habit, "id" | "createdAt" | "archived">) => string;
  updateHabit: (id: string, patch: Partial<Habit>) => void;
  archiveHabit: (id: string) => void;

  setLogStatus: (
    habitId: string,
    status: LogStatus,
    opts?: { note?: string; skipReason?: string; date?: string }
  ) => void;
  clearLog: (habitId: string, date?: string) => void;

  refreshInsights: () => void;
  dismissInsight: (id: string) => void;

  addBookmark: (
    refType: BookmarkRefType,
    refId: string,
    title: string,
    subtitle: string
  ) => void;
  removeBookmark: (id: string) => void;

  resetAll: () => void;
  replayOnboarding: () => void;
  exportData: () => string;
}

export const useWellnessStore = create<WellnessState>()(
  persist(
    (set, get) => ({
      profile: defaultProfile,
      habits: [],
      logs: [],
      insights: [],
      bookmarks: [],
      onboardingDraft: defaultDraft,
      onboardingStep: 0,

      setOnboardingStep: (step) => set({ onboardingStep: step }),

      setDraftName: (name) =>
        set((s) => ({
          onboardingDraft: { ...s.onboardingDraft, displayName: name.trim() },
        })),

      setDraftGoal: (goal) =>
        set((s) => ({
          onboardingDraft: { ...s.onboardingDraft, primaryGoal: goal },
        })),

      toggleDraftFocus: (area) =>
        set((s) => {
          const areas = s.onboardingDraft.focusAreas;
          const next = areas.includes(area)
            ? areas.filter((a) => a !== area)
            : [...areas, area];
          return {
            onboardingDraft: { ...s.onboardingDraft, focusAreas: next },
          };
        }),

      initDraftHabits: () => {
        const { onboardingDraft } = get();
        const templates = getSuggestedTemplates(
          onboardingDraft.primaryGoal,
          onboardingDraft.focusAreas
        );
        const pending = templates.map((t) => ({
          title: t.title,
          schedule: "daily" as const,
          timeLabel: t.timeLabel,
          focusArea: t.focusArea,
          icon: t.icon,
        }));
        const selectedHabitIds = templates.map((t) => t.key);
        set({
          onboardingDraft: {
            ...onboardingDraft,
            pendingHabits: pending,
            selectedHabitIds,
          },
        });
      },

      toggleDraftHabit: (templateKey) =>
        set((s) => {
          const ids = s.onboardingDraft.selectedHabitIds;
          const next = ids.includes(templateKey)
            ? ids.filter((k) => k !== templateKey)
            : [...ids, templateKey];
          return {
            onboardingDraft: {
              ...s.onboardingDraft,
              selectedHabitIds: next,
            },
          };
        }),

      addCustomDraftHabit: (title) => {
        const key = `custom_${uid("h")}`;
        const habit = {
          title: title.trim(),
          schedule: "daily" as const,
          timeLabel: "anytime",
          focusArea: "mindfulness" as FocusArea,
          icon: "add_circle",
        };
        set((s) => ({
          onboardingDraft: {
            ...s.onboardingDraft,
            pendingHabits: [...s.onboardingDraft.pendingHabits, habit],
            selectedHabitIds: [...s.onboardingDraft.selectedHabitIds, key],
          },
        }));
        return key;
      },

      completeOnboarding: (firstCompleteTemplateKey) => {
        const { onboardingDraft, profile } = get();
        const templates = getSuggestedTemplates(
          onboardingDraft.primaryGoal,
          onboardingDraft.focusAreas
        );

        const newHabits: Habit[] = templates
          .filter((t) => onboardingDraft.selectedHabitIds.includes(t.key))
          .map((t) => templateToHabit(t, uid("habit")));

        const customKeys = onboardingDraft.selectedHabitIds.filter((k) =>
          k.startsWith("custom_")
        );
        customKeys.forEach((key) => {
          const idx = onboardingDraft.selectedHabitIds.indexOf(key);
          const pending = onboardingDraft.pendingHabits[idx];
          if (
            pending &&
            !newHabits.some((h) => h.title === pending.title)
          ) {
            newHabits.push({
              ...pending,
              id: uid("habit"),
              createdAt: new Date().toISOString(),
              archived: false,
            });
          }
        });

        let uniqueHabits = newHabits.filter(
          (h, idx, arr) => arr.findIndex((x) => x.title === h.title) === idx
        );

        if (uniqueHabits.length === 0) {
          const fallback = getSuggestedTemplates("consistency", ["movement"]);
          uniqueHabits = [
            templateToHabit(fallback[0], uid("habit")),
          ];
        }

        const logs: HabitLog[] = [...get().logs];
        if (firstCompleteTemplateKey) {
          const template = templates.find(
            (t) => t.key === firstCompleteTemplateKey
          );
          const target = template
            ? uniqueHabits.find((h) => h.title === template.title)
            : uniqueHabits[0];
          if (target) {
            logs.push({
              id: uid("log"),
              habitId: target.id,
              date: todayKey(),
              status: "done",
              completedAt: new Date().toISOString(),
            });
          }
        }

        const habits = uniqueHabits;
        const newProfile: UserProfile = {
          ...profile,
          displayName:
            onboardingDraft.displayName.trim() || profile.displayName,
          primaryGoal: onboardingDraft.primaryGoal,
          focusAreas: onboardingDraft.focusAreas,
          onboardingCompletedAt: new Date().toISOString(),
        };

        const insights = generateInsights(
          habits,
          logs,
          newProfile.primaryGoal
        );

        set({
          profile: newProfile,
          habits,
          logs,
          insights,
          onboardingStep: 0,
          onboardingDraft: defaultDraft,
        });
      },

      skipOnboarding: () => {
        const fallback = getSuggestedTemplates("consistency", ["movement"]);
        const habits = fallback
          .slice(0, 4)
          .map((t) => templateToHabit(t, uid("habit")));
        set({
          profile: {
            ...get().profile,
            onboardingCompletedAt: new Date().toISOString(),
          },
          habits,
          insights: generateInsights(habits, get().logs, "consistency"),
        });
      },

      setDisplayName: (name) =>
        set((s) => ({
          profile: { ...s.profile, displayName: name.trim() },
        })),

      setWeeklyCommitment: (days) =>
        set((s) => ({
          profile: { ...s.profile, weeklyCommitmentDays: days },
        })),

      addHabit: (habit) => {
        const id = uid("habit");
        const newHabit: Habit = {
          ...habit,
          id,
          createdAt: new Date().toISOString(),
          archived: false,
        };
        set((s) => {
          const habits = [...s.habits, newHabit];
          return {
            habits,
            insights: generateInsights(
              habits,
              s.logs,
              s.profile.primaryGoal
            ),
          };
        });
        return id;
      },

      updateHabit: (id, patch) =>
        set((s) => {
          const habits = s.habits.map((h) =>
            h.id === id ? { ...h, ...patch } : h
          );
          return {
            habits,
            insights: generateInsights(
              habits,
              s.logs,
              s.profile.primaryGoal
            ),
          };
        }),

      archiveHabit: (id) =>
        set((s) => {
          const habits = s.habits.map((h) =>
            h.id === id ? { ...h, archived: true } : h
          );
          return {
            habits,
            insights: generateInsights(
              habits,
              s.logs,
              s.profile.primaryGoal
            ),
          };
        }),

      setLogStatus: (habitId, status, opts) => {
        const date = opts?.date ?? todayKey();
        set((s) => {
          const filtered = s.logs.filter(
            (l) => !(l.habitId === habitId && l.date === date)
          );
          const log: HabitLog = {
            id: uid("log"),
            habitId,
            date,
            status,
            note: opts?.note,
            skipReason: opts?.skipReason,
            completedAt: status === "done" ? new Date().toISOString() : undefined,
          };
          const logs = [...filtered, log];
          return {
            logs,
            insights: generateInsights(
              s.habits,
              logs,
              s.profile.primaryGoal
            ),
          };
        });
      },

      clearLog: (habitId, date) => {
        const d = date ?? todayKey();
        set((s) => {
          const logs = s.logs.filter(
            (l) => !(l.habitId === habitId && l.date === d)
          );
          return {
            logs,
            insights: generateInsights(
              s.habits,
              logs,
              s.profile.primaryGoal
            ),
          };
        });
      },

      refreshInsights: () =>
        set((s) => ({
          insights: generateInsights(
            s.habits,
            s.logs,
            s.profile.primaryGoal
          ),
        })),

      dismissInsight: (id) =>
        set((s) => ({
          insights: s.insights.map((i) =>
            i.id === id ? { ...i, dismissed: true } : i
          ),
        })),

      addBookmark: (refType, refId, title, subtitle) =>
        set((s) => {
          if (
            s.bookmarks.some(
              (b) => b.refType === refType && b.refId === refId
            )
          ) {
            return s;
          }
          return {
            bookmarks: [
              ...s.bookmarks,
              {
                id: uid("bookmark"),
                refType,
                refId,
                title,
                subtitle,
                savedAt: new Date().toISOString(),
              },
            ],
          };
        }),

      removeBookmark: (id) =>
        set((s) => ({
          bookmarks: s.bookmarks.filter((b) => b.id !== id),
        })),

      resetAll: () =>
        set({
          profile: defaultProfile,
          habits: [],
          logs: [],
          insights: [],
          bookmarks: [],
          onboardingDraft: defaultDraft,
          onboardingStep: 0,
        }),

      replayOnboarding: () =>
        set((s) => ({
          profile: { ...s.profile, onboardingCompletedAt: null },
          onboardingDraft: {
            ...defaultDraft,
            displayName: s.profile.displayName,
            primaryGoal: s.profile.primaryGoal,
            focusAreas: [...s.profile.focusAreas],
          },
          onboardingStep: 0,
        })),

      exportData: () => {
        const { profile, habits, logs, bookmarks } = get();
        return JSON.stringify(
          { profile, habits, logs, bookmarks, exportedAt: new Date().toISOString() },
          null,
          2
        );
      },
    }),
    {
      name: `wellness-app-v${STORAGE_VERSION}`,
      version: STORAGE_VERSION,
    }
  )
);

export function isOnboardingComplete(): boolean {
  return !!useWellnessStore.getState().profile.onboardingCompletedAt;
}
