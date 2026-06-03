import { useEffect } from "react";
import { Link, useNavigate } from "react-router";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid";
import Avatar from "@mui/material/Avatar";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Snackbar from "@mui/material/Snackbar";
import {
  CheckCircle,
  Bookmark,
  Settings,
  Share,
} from "@mui/icons-material";
import { useState } from "react";
import heroImage from "../../imports/HighFidelityHealthAppUi/f5d5551bb393bd2bc087fa5c7bd005b31be78afb.png";
import { useWellnessStore } from "../store/wellnessStore";
import {
  computeWellnessScore,
  getDailyCompletionRate,
  getGlobalStreak,
  getSnoozedHabits,
  getTodayStatus,
  getWeekSummary,
  isBookmarked,
} from "../store/selectors";
import { formatDisplayDate, greetingName } from "../lib/dates";
import { HabitRow } from "./HabitRow";
import { InsightCard } from "./InsightCard";
import { celebrateCompletion } from "./celebrate";
import { shareProgress } from "../lib/share";

export function Dashboard() {
  const navigate = useNavigate();
  const [snack, setSnack] = useState("");

  const profile = useWellnessStore((s) => s.profile);
  const habits = useWellnessStore((s) => s.habits);
  const logs = useWellnessStore((s) => s.logs);
  const insights = useWellnessStore((s) => s.insights);
  const bookmarks = useWellnessStore((s) => s.bookmarks);
  const setLogStatus = useWellnessStore((s) => s.setLogStatus);
  const clearLog = useWellnessStore((s) => s.clearLog);
  const addBookmark = useWellnessStore((s) => s.addBookmark);
  const removeBookmark = useWellnessStore((s) => s.removeBookmark);
  const refreshInsights = useWellnessStore((s) => s.refreshInsights);

  useEffect(() => {
    refreshInsights();
  }, [habits.length, logs.length, refreshInsights]);

  const active = habits.filter((h) => !h.archived);
  const { score, label } = computeWellnessScore(habits, logs);
  const streak = getGlobalStreak(habits, logs);
  const week = getWeekSummary(habits, logs);
  const snoozed = getSnoozedHabits(habits, logs);
  const todayHabits = active.filter(
    (h) => getTodayStatus(h.id, logs) !== "snoozed"
  );
  const completionRate = Math.round(getDailyCompletionRate(habits, logs) * 100);

  const visibleInsights = insights.filter((i) => !i.dismissed).slice(0, 3);

  const toggleHabit = (habitId: string) => {
    const status = getTodayStatus(habitId, logs);
    if (status === "done") {
      clearLog(habitId);
    } else {
      setLogStatus(habitId, "done");
      celebrateCompletion();
    }
  };

  const handleInsightAction = (insight: (typeof insights)[0]) => {
    if (insight.actionLabel.includes("analytics")) {
      navigate("/analytics");
      return;
    }
    if (insight.actionLabel.includes("share")) {
      handleShare();
      return;
    }
    if (insight.actionHabitId) {
      const status = getTodayStatus(insight.actionHabitId, logs);
      if (status !== "done") {
        setLogStatus(insight.actionHabitId, "done");
        celebrateCompletion();
      }
      navigate(`/habits/${insight.actionHabitId}`);
    }
  };

  const handleShare = async () => {
    const result = await shareProgress(profile, habits, logs);
    setSnack(
      result === "shared"
        ? "shared!"
        : result === "copied"
        ? "copied to clipboard"
        : "could not share"
    );
    addBookmark(
      "summary",
      `summary_${Date.now()}`,
      "weekly progress",
      `${streak} day streak · ${score}% wellness`
    );
  };

  const toggleInsightBookmark = (insight: (typeof insights)[0]) => {
    const saved = isBookmarked(bookmarks, "insight", insight.id);
    if (saved) {
      const b = bookmarks.find(
        (x) => x.refType === "insight" && x.refId === insight.id
      );
      if (b) removeBookmark(b.id);
    } else {
      addBookmark("insight", insight.id, insight.title, insight.body);
    }
  };

  return (
    <Box sx={{ p: 3, pb: 10, bgcolor: "background.default", minHeight: "100vh" }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        sx={{ mb: 4 }}
      >
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
            {formatDisplayDate()}
          </Typography>
          <Typography variant="h1">
            {greetingName(profile.displayName)}
          </Typography>
        </Box>
        <Stack direction="row" spacing={0.5}>
          <IconButton component={Link} to="/library" size="small" aria-label="saved">
            <Bookmark sx={{ color: "text.secondary" }} />
          </IconButton>
          <IconButton size="small" onClick={handleShare} aria-label="share">
            <Share sx={{ color: "text.secondary" }} />
          </IconButton>
          <IconButton component={Link} to="/settings" size="small" aria-label="settings">
            <Settings sx={{ color: "text.secondary" }} />
          </IconButton>
        </Stack>
      </Stack>

      <Stack spacing={2}>
        <Card elevation={0} sx={{ borderRadius: 6, overflow: "hidden", height: 172 }}>
          <img
            src={heroImage}
            alt="Wellness activity"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Card>

        <Card
          elevation={2}
          sx={{
            background:
              "linear-gradient(135deg, rgba(200, 245, 96, 0.08) 0%, rgba(200, 245, 96, 0.02) 100%)",
            border: "1px solid rgba(200, 245, 96, 0.2)",
          }}
        >
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" color="text.secondary" gutterBottom>
                  wellness score
                </Typography>
                <Stack direction="row" alignItems="baseline" spacing={1}>
                  <Typography variant="h1" sx={{ fontSize: "3rem" }}>
                    {score}
                  </Typography>
                  <Typography variant="h3" color="text.secondary">
                    / 100
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  {label}
                </Typography>
              </Box>
              <Box sx={{ position: "relative", display: "inline-flex" }}>
                <CircularProgress
                  variant="determinate"
                  value={score}
                  size={120}
                  thickness={3}
                  sx={{ color: "primary.main" }}
                />
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Avatar sx={{ bgcolor: "rgba(200, 245, 96, 0.2)", width: 48, height: 48 }}>
                    <CheckCircle sx={{ color: "primary.main" }} />
                  </Avatar>
                </Box>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {visibleInsights.length > 0 && (
          <Card elevation={1}>
            <CardContent>
              <Typography variant="caption" color="text.secondary" gutterBottom>
                insights for you
              </Typography>
              <Stack spacing={1.5} sx={{ mt: 2 }}>
                {visibleInsights.map((insight) => (
                  <InsightCard
                    key={insight.id}
                    insight={insight}
                    bookmarked={isBookmarked(bookmarks, "insight", insight.id)}
                    onAction={() => handleInsightAction(insight)}
                    onBookmark={() => toggleInsightBookmark(insight)}
                  />
                ))}
              </Stack>
            </CardContent>
          </Card>
        )}

        <Grid container spacing={2}>
          <Grid size={6}>
            <Card elevation={1}>
              <CardContent>
                <Typography variant="caption" color="text.secondary">
                  today
                </Typography>
                <Typography variant="h2">
                  {active.filter((h) => getTodayStatus(h.id, logs) === "done").length}/{active.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  habits done
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={6}>
            <Card elevation={1}>
              <CardContent>
                <Typography variant="caption" color="text.secondary">
                  streak
                </Typography>
                <Typography variant="h2">{streak}</Typography>
                <Typography variant="body2" color="text.secondary">
                  day streak
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {snoozed.length > 0 && (
          <Card elevation={1}>
            <CardContent>
              <Typography variant="caption" color="text.secondary" gutterBottom>
                later today
              </Typography>
              <Stack spacing={1} sx={{ mt: 1 }}>
                {snoozed.map((habit) => (
                  <HabitRow
                    key={habit.id}
                    habit={habit}
                    status="snoozed"
                    onToggle={() => toggleHabit(habit.id)}
                    onSnooze={() => clearLog(habit.id)}
                    onSkip={() =>
                      setLogStatus(habit.id, "skipped", {
                        skipReason: "skipped",
                      })
                    }
                    onOpen={() => navigate(`/habits/${habit.id}`)}
                  />
                ))}
              </Stack>
            </CardContent>
          </Card>
        )}

        <Card elevation={1}>
          <CardContent>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 2 }}
            >
              <Typography variant="caption" color="text.secondary">
                today's habits
              </Typography>
              <Button
                component={Link}
                to="/goals"
                size="small"
                sx={{ textTransform: "lowercase", color: "primary.main" }}
              >
                manage
              </Button>
            </Stack>
            <Stack spacing={1.5}>
              {active.length === 0 ? (
                <Typography color="text.secondary">
                  No habits yet.{" "}
                  <Button component={Link} to="/goals" size="small">
                    add habits
                  </Button>
                </Typography>
              ) : (
                todayHabits.map((habit) => (
                  <HabitRow
                    key={habit.id}
                    habit={habit}
                    status={getTodayStatus(habit.id, logs)}
                    onToggle={() => toggleHabit(habit.id)}
                    onSnooze={() => setLogStatus(habit.id, "snoozed")}
                    onSkip={() =>
                      setLogStatus(habit.id, "skipped", {
                        skipReason: "skipped",
                      })
                    }
                    onOpen={() => navigate(`/habits/${habit.id}`)}
                  />
                ))
              )}
            </Stack>
          </CardContent>
        </Card>

        <Card
          elevation={3}
          sx={{ bgcolor: "primary.main", color: "primary.contrastText" }}
        >
          <CardContent>
            <Typography variant="h3" gutterBottom>
              {completionRate >= 70
                ? "you're thriving today!"
                : "keep building momentum"}
            </Typography>
            <Typography variant="body1" sx={{ mb: 2, opacity: 0.85 }}>
              {week.rate}% weekly completion ·{" "}
              {active.filter((h) => getTodayStatus(h.id, logs) === "done").length}{" "}
              habits done today
            </Typography>
            <Button
              variant="outlined"
              onClick={handleShare}
              sx={{
                borderColor: "rgba(10,10,10,0.3)",
                color: "primary.contrastText",
                textTransform: "lowercase",
              }}
            >
              share progress
            </Button>
          </CardContent>
        </Card>
      </Stack>

      <Snackbar
        open={!!snack}
        autoHideDuration={3000}
        onClose={() => setSnack("")}
        message={snack}
      />
    </Box>
  );
}
