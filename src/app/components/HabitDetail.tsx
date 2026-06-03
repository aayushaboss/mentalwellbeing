import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import { ArrowBack, Bookmark, BookmarkBorder, Check } from "@mui/icons-material";
import { format, subDays } from "date-fns";
import { useWellnessStore } from "../store/wellnessStore";
import {
  getHabitStreak,
  getLogForDate,
  getTodayStatus,
  isBookmarked,
} from "../store/selectors";
import { todayKey } from "../lib/dates";

export function HabitDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const habit = useWellnessStore((s) => s.habits.find((h) => h.id === id));
  const logs = useWellnessStore((s) => s.logs);
  const setLogStatus = useWellnessStore((s) => s.setLogStatus);
  const clearLog = useWellnessStore((s) => s.clearLog);
  const bookmarks = useWellnessStore((s) => s.bookmarks);
  const addBookmark = useWellnessStore((s) => s.addBookmark);
  const removeBookmark = useWellnessStore((s) => s.removeBookmark);
  const [note, setNote] = useState("");

  if (!habit) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Habit not found.</Typography>
        <Button component={Link} to="/goals">
          back to goals
        </Button>
      </Box>
    );
  }

  const streak = getHabitStreak(habit.id, logs);
  const today = todayKey();
  const todayStatus = getTodayStatus(habit.id, logs, today);
  const todayLog = getLogForDate(habit.id, logs, today);

  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = subDays(new Date(), 29 - i);
    const key = format(d, "yyyy-MM-dd");
    const log = getLogForDate(habit.id, logs, key);
    return { key, done: log?.status === "done" };
  });

  const saveNote = () => {
    if (todayStatus === "done" || todayStatus === "skipped") {
      setLogStatus(habit.id, todayStatus, {
        note: note.trim() || undefined,
      });
    }
  };

  return (
    <Box sx={{ p: 3, pb: 10, bgcolor: "background.default", minHeight: "100vh" }}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 4 }}>
        <IconButton
          onClick={() => navigate(-1)}
          sx={{
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <ArrowBack sx={{ fontSize: 20 }} />
        </IconButton>
        <Typography variant="h1" sx={{ fontSize: "1.5rem", flex: 1 }}>
          {habit.title}
        </Typography>
        <IconButton
          onClick={() => {
            const saved = isBookmarked(bookmarks, "habit", habit.id);
            if (saved) {
              const b = bookmarks.find(
                (x) => x.refType === "habit" && x.refId === habit.id
              );
              if (b) removeBookmark(b.id);
            } else {
              addBookmark("habit", habit.id, habit.title, habit.timeLabel);
            }
          }}
        >
          {isBookmarked(bookmarks, "habit", habit.id) ? (
            <Bookmark sx={{ color: "primary.main" }} />
          ) : (
            <BookmarkBorder />
          )}
        </IconButton>
      </Stack>

      <Stack spacing={2}>
        <Card
          elevation={2}
          sx={{
            background:
              "linear-gradient(135deg, rgba(200, 245, 96, 0.1) 0%, rgba(200, 245, 96, 0.02) 100%)",
            border: "1px solid rgba(200, 245, 96, 0.2)",
          }}
        >
          <CardContent>
            <Typography variant="caption" color="text.secondary">
              current streak
            </Typography>
            <Typography variant="h1" sx={{ fontSize: "3rem" }}>
              {streak}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {habit.timeLabel} · {habit.focusArea}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
              <Button
                variant="contained"
                disabled={todayStatus === "done"}
                onClick={() => {
                  setLogStatus(habit.id, "done");
                }}
                sx={{
                  textTransform: "lowercase",
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                }}
              >
                mark done today
              </Button>
              {todayStatus && (
                <Button
                  variant="outlined"
                  onClick={() => clearLog(habit.id)}
                  sx={{ textTransform: "lowercase" }}
                >
                  undo
                </Button>
              )}
            </Stack>
          </CardContent>
        </Card>

        <Card elevation={1}>
          <CardContent>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              last 30 days
            </Typography>
            <Grid container spacing={0.5} columns={15}>
              {last30.map((day) => (
                <Grid item key={day.key} xs={1}>
                  <Box
                    sx={{
                      aspectRatio: "1",
                      borderRadius: 1,
                      bgcolor: day.done
                        ? "primary.main"
                        : "rgba(255, 255, 255, 0.06)",
                      minWidth: 12,
                    }}
                    title={day.key}
                  />
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>

        <Card elevation={1}>
          <CardContent>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              note for today
            </Typography>
            <TextField
              fullWidth
              multiline
              minRows={2}
              value={note || todayLog?.note || ""}
              onChange={(e) => setNote(e.target.value)}
              placeholder="how did it go?"
              sx={{ mb: 2 }}
            />
            <Button
              variant="outlined"
              onClick={saveNote}
              disabled={!todayStatus}
              sx={{ textTransform: "lowercase" }}
            >
              save note
            </Button>
          </CardContent>
        </Card>

        <Card elevation={1}>
          <CardContent>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              this week
            </Typography>
            <Stack direction="row" justifyContent="space-between">
              {Array.from({ length: 7 }, (_, i) => {
                const d = subDays(new Date(), 6 - i);
                const key = format(d, "yyyy-MM-dd");
                const done =
                  getLogForDate(habit.id, logs, key)?.status === "done";
                return (
                  <Stack key={key} alignItems="center" spacing={0.5}>
                    <Typography variant="caption" color="text.secondary">
                      {format(d, "EEEEE")}
                    </Typography>
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: "50%",
                        bgcolor: done
                          ? "primary.main"
                          : "rgba(255, 255, 255, 0.05)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {done && (
                        <Check
                          sx={{
                            fontSize: 18,
                            color: "primary.contrastText",
                          }}
                        />
                      )}
                    </Box>
                  </Stack>
                );
              })}
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}
