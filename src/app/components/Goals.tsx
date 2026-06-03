import { useState } from "react";
import { Link, useNavigate } from "react-router";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import { ArrowBack, Check, EmojiEvents } from "@mui/icons-material";
import { useWellnessStore } from "../store/wellnessStore";
import {
  getDailyCompletionRate,
  getHabitStreak,
  getTodayStatus,
  getWeekSummary,
} from "../store/selectors";
import { weekDayLabels } from "../lib/dates";
import { HabitRow } from "./HabitRow";
import { celebrateCompletion } from "./celebrate";
import type { FocusArea } from "../store/types";

export function Goals() {
  const navigate = useNavigate();
  const habits = useWellnessStore((s) => s.habits);
  const logs = useWellnessStore((s) => s.logs);
  const setLogStatus = useWellnessStore((s) => s.setLogStatus);
  const clearLog = useWellnessStore((s) => s.clearLog);
  const addHabit = useWellnessStore((s) => s.addHabit);

  const [addOpen, setAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const active = habits.filter((h) => !h.archived);
  const doneCount = active.filter(
    (h) => getTodayStatus(h.id, logs) === "done"
  ).length;
  const progressPercentage =
    active.length > 0
      ? Math.round((doneCount / active.length) * 100)
      : 0;

  const week = getWeekSummary(habits, logs);
  const weekDays = weekDayLabels();
  const topStreak = active
    .map((h) => ({ h, streak: getHabitStreak(h.id, logs) }))
    .sort((a, b) => b.streak - a.streak)[0];

  const toggleHabit = (habitId: string) => {
    if (getTodayStatus(habitId, logs) === "done") {
      clearLog(habitId);
    } else {
      setLogStatus(habitId, "done");
      celebrateCompletion();
    }
  };

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addHabit({
      title: newTitle.trim(),
      schedule: "daily",
      timeLabel: "anytime",
      focusArea: "mindfulness" as FocusArea,
      icon: "add_circle",
    });
    setNewTitle("");
    setAddOpen(false);
  };

  return (
    <Box sx={{ p: 3, pb: 10, bgcolor: "background.default", minHeight: "100vh" }}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 4 }}>
        <IconButton
          component={Link}
          to="/"
          sx={{
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <ArrowBack sx={{ fontSize: 20 }} />
        </IconButton>
        <Typography variant="h1" sx={{ flex: 1 }}>
          daily goals
        </Typography>
        <Button
          size="small"
          onClick={() => setAddOpen(true)}
          sx={{ textTransform: "lowercase", color: "primary.main" }}
        >
          add
        </Button>
      </Stack>

      <Stack spacing={2}>
        <Card
          elevation={2}
          sx={{
            background:
              "linear-gradient(135deg, rgba(200, 245, 96, 0.1) 0%, rgba(200, 245, 96, 0.05) 100%)",
            border: "1px solid rgba(200, 245, 96, 0.2)",
          }}
        >
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" color="text.secondary">
                  today's progress
                </Typography>
                <Stack direction="row" alignItems="baseline" spacing={1}>
                  <Typography variant="h1" sx={{ fontSize: "2.25rem" }}>
                    {doneCount}
                  </Typography>
                  <Typography variant="h3" color="text.secondary">
                    / {active.length}
                  </Typography>
                </Stack>
              </Box>
              <Typography variant="h1" sx={{ fontSize: "3rem" }}>
                {progressPercentage}%
              </Typography>
            </Stack>
            <Box
              sx={{
                mt: 2,
                height: 12,
                borderRadius: 2,
                bgcolor: "rgba(10, 10, 10, 0.3)",
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  height: "100%",
                  width: `${progressPercentage}%`,
                  bgcolor: "primary.main",
                  transition: "width 0.5s",
                }}
              />
            </Box>
          </CardContent>
        </Card>

        <Card elevation={1}>
          <CardContent>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              daily habits
            </Typography>
            <Stack spacing={1} sx={{ mt: 2 }}>
              {active.map((habit) => (
                <HabitRow
                  key={habit.id}
                  habit={habit}
                  status={getTodayStatus(habit.id, logs)}
                  onToggle={() => toggleHabit(habit.id)}
                  onSnooze={() => setLogStatus(habit.id, "snoozed")}
                  onSkip={() =>
                    setLogStatus(habit.id, "skipped", { skipReason: "skipped" })
                  }
                  onOpen={() => navigate(`/habits/${habit.id}`)}
                />
              ))}
            </Stack>
          </CardContent>
        </Card>

        <Card elevation={1}>
          <CardContent>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              this week
            </Typography>
            <Grid container spacing={1} justifyContent="space-between" sx={{ mt: 2 }}>
              {weekDays.map(({ day, dateKey }) => {
                const dayHabits = active.length;
                const dayDone = active.filter(
                  (h) => getTodayStatus(h.id, logs, dateKey) === "done"
                ).length;
                const full = dayHabits > 0 && dayDone === dayHabits;
                return (
                  <Grid key={dateKey} size="auto">
                    <Stack alignItems="center" spacing={1}>
                      <Typography variant="caption" color="text.secondary">
                        {day}
                      </Typography>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: "50%",
                          bgcolor: full
                            ? "primary.main"
                            : dayDone > 0
                            ? "rgba(200, 245, 96, 0.4)"
                            : "rgba(255, 255, 255, 0.05)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {full ? (
                          <Check sx={{ color: "primary.contrastText" }} />
                        ) : (
                          <Typography variant="caption" fontWeight={700}>
                            {dayDone}
                          </Typography>
                        )}
                      </Box>
                    </Stack>
                  </Grid>
                );
              })}
            </Grid>
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid size={6}>
                <Box
                  sx={{
                    py: 2,
                    textAlign: "center",
                    bgcolor: "rgba(255, 255, 255, 0.03)",
                    borderRadius: 4,
                  }}
                >
                  <Typography variant="h2">{week.completed}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    habits completed
                  </Typography>
                </Box>
              </Grid>
              <Grid size={6}>
                <Box
                  sx={{
                    py: 2,
                    textAlign: "center",
                    bgcolor: "rgba(200, 245, 96, 0.1)",
                    borderRadius: 4,
                    border: "1px solid rgba(200, 245, 96, 0.2)",
                  }}
                >
                  <Typography variant="h2">{week.rate}%</Typography>
                  <Typography variant="caption" color="text.secondary">
                    success rate
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {topStreak && topStreak.streak > 0 && (
          <Card elevation={1}>
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box sx={{ bgcolor: "primary.main", borderRadius: 3, p: 1.25 }}>
                  <EmojiEvents sx={{ color: "primary.contrastText" }} />
                </Box>
                <Box>
                  <Typography fontWeight={600}>
                    {topStreak.streak} day streak
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {topStreak.h.title}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        )}
      </Stack>

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} fullWidth>
        <DialogTitle sx={{ textTransform: "lowercase" }}>new habit</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="habit name"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddOpen(false)}>cancel</Button>
          <Button onClick={handleAdd} variant="contained">
            add habit
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
