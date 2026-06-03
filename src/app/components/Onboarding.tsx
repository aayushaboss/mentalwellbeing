import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Chip from "@mui/material/Chip";
import Checkbox from "@mui/material/Checkbox";
import Avatar from "@mui/material/Avatar";
import {
  Favorite,
  BatteryChargingFull,
  Loop,
  CheckCircle,
} from "@mui/icons-material";
import { useWellnessStore } from "../store/wellnessStore";
import { FOCUS_LABELS, GOAL_LABELS, getSuggestedTemplates } from "../store/habitPacks";
import type { FocusArea, PrimaryGoal } from "../store/types";
import { celebrateCompletion } from "./celebrate";

const TOTAL_STEPS = 6;
const GOALS: { id: PrimaryGoal; icon: typeof Favorite }[] = [
  { id: "energy", icon: BatteryChargingFull },
  { id: "recovery", icon: Favorite },
  { id: "consistency", icon: Loop },
];
const FOCUS_AREAS: FocusArea[] = [
  "sleep",
  "movement",
  "nutrition",
  "mindfulness",
  "hydration",
];

export function Onboarding() {
  const navigate = useNavigate();
  const [customHabit, setCustomHabit] = useState("");
  const [firstCompleteId, setFirstCompleteId] = useState<string | null>(null);

  const step = useWellnessStore((s) => s.onboardingStep);
  const draft = useWellnessStore((s) => s.onboardingDraft);
  const setStep = useWellnessStore((s) => s.setOnboardingStep);
  const setDraftName = useWellnessStore((s) => s.setDraftName);
  const setDraftGoal = useWellnessStore((s) => s.setDraftGoal);
  const toggleDraftFocus = useWellnessStore((s) => s.toggleDraftFocus);
  const initDraftHabits = useWellnessStore((s) => s.initDraftHabits);
  const toggleDraftHabit = useWellnessStore((s) => s.toggleDraftHabit);
  const addCustomDraftHabit = useWellnessStore((s) => s.addCustomDraftHabit);
  const completeOnboarding = useWellnessStore((s) => s.completeOnboarding);
  const skipOnboarding = useWellnessStore((s) => s.skipOnboarding);
  const setWeeklyCommitment = useWellnessStore((s) => s.setWeeklyCommitment);
  const weeklyCommitment = useWellnessStore(
    (s) => s.profile.weeklyCommitmentDays
  );

  const templates = getSuggestedTemplates(
    draft.primaryGoal,
    draft.focusAreas
  );

  useEffect(() => {
    if (step === 3 && draft.pendingHabits.length === 0) {
      initDraftHabits();
    }
  }, [step, draft.pendingHabits.length, initDraftHabits]);

  const progressDots = Array.from({ length: TOTAL_STEPS });

  const handleNext = () => {
    if (step === 5) {
      completeOnboarding(firstCompleteId ?? undefined);
      navigate("/");
      return;
    }
    if (step === 4 && firstCompleteId) {
      celebrateCompletion();
      setStep(5);
      return;
    }
    setStep(step + 1);
  };

  const canContinue = () => {
    if (step === 1) return !!draft.primaryGoal;
    if (step === 2) return draft.focusAreas.length >= 1;
    if (step === 3) return draft.selectedHabitIds.length >= 1;
    if (step === 4) return !!firstCompleteId;
    return true;
  };

  const packHabits = templates.map((t) => ({
    key: t.key,
    title: t.title,
    timeLabel: t.timeLabel,
    selected: draft.selectedHabitIds.includes(t.key),
  }));

  return (
    <Box
      sx={{
        height: "100vh",
        width: "100%",
        maxWidth: 430,
        mx: "auto",
        bgcolor: "background.default",
        display: "flex",
        flexDirection: "column",
        p: 3,
        overflow: "hidden",
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 4, mt: 2 }}
      >
        <Button
          onClick={() => {
            skipOnboarding();
            navigate("/");
          }}
          sx={{
            color: "text.secondary",
            textTransform: "lowercase",
            fontWeight: 500,
          }}
        >
          skip
        </Button>
        <Stack direction="row" spacing={0.5}>
          {progressDots.map((_, i) => (
            <Box
              key={i}
              sx={{
                height: 4,
                borderRadius: 1,
                width: i === step ? 24 : 12,
                bgcolor:
                  i <= step ? "primary.main" : "rgba(255, 255, 255, 0.08)",
                transition: "all 0.3s",
              }}
            />
          ))}
        </Stack>
      </Stack>

      <Box sx={{ flex: 1, overflowY: "auto", pb: 2 }}>
        {step === 0 && (
          <Stack spacing={3} sx={{ pt: 4 }}>
            <Typography variant="h1" sx={{ fontSize: "2rem" }}>
              welcome to vital
            </Typography>
            <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>
              Your personal wellness companion. Pick goals, build habits, and
              see progress that actually reflects your day.
            </Typography>
            <Stack spacing={1}>
              {[
                "Personalized daily wellness score",
                "Track habits in one tap",
                "Insights that suggest your next action",
              ].map((f) => (
                <Stack key={f} direction="row" spacing={1.5} alignItems="center">
                  <CheckCircle sx={{ color: "primary.main", fontSize: 20 }} />
                  <Typography variant="body2">{f}</Typography>
                </Stack>
              ))}
            </Stack>
          </Stack>
        )}

        {step === 1 && (
          <Stack spacing={3}>
            <Typography variant="h1" sx={{ fontSize: "1.75rem" }}>
              what's your main goal?
            </Typography>
            <Typography color="text.secondary">
              This shapes your habit suggestions and home screen insights.
            </Typography>
            <TextField
              label="your name"
              value={draft.displayName}
              onChange={(e) => setDraftName(e.target.value)}
              fullWidth
              variant="outlined"
              sx={{ mb: 1 }}
            />
            <Stack spacing={1.5}>
              {GOALS.map(({ id, icon: Icon }) => (
                <Box
                  key={id}
                  onClick={() => setDraftGoal(id)}
                  sx={{
                    p: 2.5,
                    borderRadius: 4,
                    cursor: "pointer",
                    border: "2px solid",
                    borderColor:
                      draft.primaryGoal === id
                        ? "primary.main"
                        : "divider",
                    bgcolor:
                      draft.primaryGoal === id
                        ? "rgba(200, 245, 96, 0.08)"
                        : "background.paper",
                  }}
                >
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar sx={{ bgcolor: "rgba(200, 245, 96, 0.15)" }}>
                      <Icon sx={{ color: "primary.main" }} />
                    </Avatar>
                    <Typography fontWeight={700}>
                      {GOAL_LABELS[id]}
                    </Typography>
                  </Stack>
                </Box>
              ))}
            </Stack>
          </Stack>
        )}

        {step === 2 && (
          <Stack spacing={3}>
            <Typography variant="h1" sx={{ fontSize: "1.75rem" }}>
              what do you want to focus on?
            </Typography>
            <Typography color="text.secondary">
              Choose at least one — we'll tailor your starter habits.
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {FOCUS_AREAS.map((area) => (
                <Chip
                  key={area}
                  label={FOCUS_LABELS[area]}
                  onClick={() => toggleDraftFocus(area)}
                  color={draft.focusAreas.includes(area) ? "primary" : "default"}
                  variant={
                    draft.focusAreas.includes(area) ? "filled" : "outlined"
                  }
                  sx={{ fontWeight: 600 }}
                />
              ))}
            </Box>
          </Stack>
        )}

        {step === 3 && (
          <Stack spacing={3}>
            <Typography variant="h1" sx={{ fontSize: "1.75rem" }}>
              your starter habits
            </Typography>
            <Typography color="text.secondary">
              Toggle any you don't want. Add one custom habit if you'd like.
            </Typography>
            <Stack spacing={1}>
              {packHabits.map((h) => (
                <Box
                  key={h.key}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    p: 2,
                    borderRadius: 3,
                    bgcolor: "rgba(255, 255, 255, 0.03)",
                  }}
                >
                  <Checkbox
                    checked={h.selected}
                    onChange={() => toggleDraftHabit(h.key)}
                    sx={{ "&.Mui-checked": { color: "primary.main" } }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Typography fontWeight={600}>{h.title}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {h.timeLabel}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Stack>
            <Stack direction="row" spacing={1}>
              <TextField
                size="small"
                placeholder="custom habit"
                value={customHabit}
                onChange={(e) => setCustomHabit(e.target.value)}
                fullWidth
              />
              <Button
                variant="outlined"
                disabled={!customHabit.trim()}
                onClick={() => {
                  addCustomDraftHabit(customHabit);
                  setCustomHabit("");
                }}
                sx={{ textTransform: "lowercase" }}
              >
                add
              </Button>
            </Stack>
          </Stack>
        )}

        {step === 4 && (
          <Stack spacing={3}>
            <Typography variant="h1" sx={{ fontSize: "1.75rem" }}>
              your first win
            </Typography>
            <Typography color="text.secondary">
              Complete one habit now — you'll see your personalized home right
              after.
            </Typography>
            <Stack spacing={1}>
              {packHabits
                .filter((h) => h.selected)
                .map((h) => (
                  <Box
                    key={h.key}
                    onClick={() => setFirstCompleteId(h.key)}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      cursor: "pointer",
                      border: "2px solid",
                      borderColor:
                        firstCompleteId === h.key
                          ? "primary.main"
                          : "divider",
                      bgcolor:
                        firstCompleteId === h.key
                          ? "rgba(200, 245, 96, 0.1)"
                          : "transparent",
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    {firstCompleteId === h.key && (
                      <CheckCircle sx={{ color: "primary.main" }} />
                    )}
                    <Box>
                      <Typography fontWeight={600}>{h.title}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        tap to mark complete
                      </Typography>
                    </Box>
                  </Box>
                ))}
            </Stack>
          </Stack>
        )}

        {step === 5 && (
          <Stack spacing={3} sx={{ pt: 2 }}>
            <Typography variant="h1" sx={{ fontSize: "1.75rem" }}>
              you're set
            </Typography>
            <Typography color="text.secondary">
              Optional: how many days will you show up this week?
            </Typography>
            <Stack direction="row" flexWrap="wrap" gap={1}>
              {[3, 4, 5, 6, 7].map((d) => (
                <Chip
                  key={d}
                  label={`${d} days`}
                  onClick={() => setWeeklyCommitment(d)}
                  color={weeklyCommitment === d ? "primary" : "default"}
                  variant={weeklyCommitment === d ? "filled" : "outlined"}
                />
              ))}
            </Stack>
            <Button
              variant="text"
              onClick={() => setWeeklyCommitment(null)}
              sx={{ textTransform: "lowercase", alignSelf: "flex-start" }}
            >
              skip commitment
            </Button>
          </Stack>
        )}
      </Box>

      <Button
        onClick={handleNext}
        disabled={!canContinue()}
        variant="contained"
        fullWidth
        sx={{
          py: 2,
          borderRadius: 4,
          fontWeight: 700,
          textTransform: "lowercase",
          bgcolor: "primary.main",
          color: "primary.contrastText",
        }}
      >
        {step === 0
          ? "get started"
          : step === 5
          ? "go to home"
          : step === 4
          ? "celebrate & continue"
          : "continue"}
      </Button>
    </Box>
  );
}
