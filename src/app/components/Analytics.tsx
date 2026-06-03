import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid";
import CircularProgress from "@mui/material/CircularProgress";
import { ArrowBack, TrendingUp } from "@mui/icons-material";
import { Link } from "react-router";
import { useWellnessStore } from "../store/wellnessStore";
import {
  computeWellnessScore,
  getGlobalStreak,
  getHabitStreak,
  getWeeklyCompletionByDay,
  getWeekSummary,
} from "../store/selectors";
import { FOCUS_LABELS } from "../store/habitPacks";
import type { FocusArea } from "../store/types";

export function Analytics() {
  const habits = useWellnessStore((s) => s.habits);
  const logs = useWellnessStore((s) => s.logs);

  const active = habits.filter((h) => !h.archived);
  const { score } = computeWellnessScore(habits, logs);
  const weeklyActivity = getWeeklyCompletionByDay(habits, logs);
  const week = getWeekSummary(habits, logs);
  const streak = getGlobalStreak(habits, logs);

  const byFocus = (["movement", "hydration", "mindfulness", "sleep", "nutrition"] as FocusArea[]).map(
    (area) => {
      const areaHabits = active.filter((h) => h.focusArea === area);
      if (areaHabits.length === 0) return null;
      const avg =
        areaHabits.reduce((s, h) => s + getHabitStreak(h.id, logs), 0) /
        areaHabits.length;
      const pct = Math.min(100, Math.round(avg * 12 + 20));
      return { area, label: FOCUS_LABELS[area], pct };
    }
  ).filter(Boolean) as { area: FocusArea; label: string; pct: number }[];

  const topStreaks = active
    .map((h) => ({ title: h.title, streak: getHabitStreak(h.id, logs) }))
    .sort((a, b) => b.streak - a.streak)
    .slice(0, 3);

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
        <Typography variant="h1">analytics</Typography>
      </Stack>

      <Stack spacing={2}>
        <Card elevation={1}>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" color="text.secondary">
                  wellness score
                </Typography>
                <Stack direction="row" alignItems="baseline" spacing={1}>
                  <Typography sx={{ fontSize: "4rem", fontWeight: 700, lineHeight: 1 }}>
                    {score}
                  </Typography>
                  <Typography variant="h3" color="text.secondary">
                    / 100
                  </Typography>
                </Stack>
              </Box>
              <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: "primary.main" }}>
                <TrendingUp sx={{ fontSize: 14 }} />
                <Typography variant="caption" fontWeight={700}>
                  {week.rate}% week
                </Typography>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Card elevation={1}>
          <CardContent>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              weekly completion
            </Typography>
            <Box sx={{ height: 160, display: "flex", alignItems: "flex-end", gap: 1, mt: 2, mb: 1 }}>
              {weeklyActivity.map((day, i) => (
                <Box key={i} sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5 }}>
                  <Box
                    sx={{
                      width: "100%",
                      height: `${day.height}%`,
                      minHeight: 8,
                      bgcolor: "primary.main",
                      borderTopLeftRadius: 12,
                      borderTopRightRadius: 12,
                      opacity: 0.85 + day.rate * 0.15,
                    }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {day.day}
                  </Typography>
                </Box>
              ))}
            </Box>
            <Typography variant="body2" color="text.secondary">
              avg: {week.rate}% completion this week
            </Typography>
          </CardContent>
        </Card>

        {byFocus.length > 0 && (
          <Grid container spacing={1.5}>
            {byFocus.slice(0, 3).map(({ label, pct }) => (
              <Grid key={label} size={4}>
                <Card elevation={1}>
                  <CardContent sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <Box sx={{ position: "relative", display: "inline-flex", mb: 1 }}>
                      <CircularProgress variant="determinate" value={pct} size={72} thickness={4} sx={{ color: "primary.main" }} />
                      <Box
                        sx={{
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Typography variant="caption" fontWeight={700}>
                          {pct}%
                        </Typography>
                      </Box>
                    </Box>
                    <Typography variant="caption" color="text.secondary" textAlign="center">
                      {label}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        <Card
          elevation={2}
          sx={{
            background: "linear-gradient(135deg, rgba(200, 245, 96, 0.1) 0%, rgba(200, 245, 96, 0.05) 100%)",
            border: "1px solid rgba(200, 245, 96, 0.2)",
          }}
        >
          <CardContent>
            <Typography variant="caption" color="text.secondary">
              current streak
            </Typography>
            <Typography variant="h1" sx={{ fontSize: "2.25rem" }}>
              {streak} days
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              top habits
            </Typography>
            <Stack spacing={1} sx={{ mt: 2 }}>
              {topStreaks.map((s) => (
                <Stack key={s.title} direction="row" justifyContent="space-between">
                  <Typography variant="body2">{s.title}</Typography>
                  <Typography variant="body2" color="primary.main" fontWeight={700}>
                    {s.streak}d
                  </Typography>
                </Stack>
              ))}
              {topStreaks.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  Complete habits to see streaks here.
                </Typography>
              )}
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}
