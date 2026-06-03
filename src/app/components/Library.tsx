import { Link } from "react-router";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import { ArrowBack, Delete } from "@mui/icons-material";
import { useWellnessStore } from "../store/wellnessStore";
import { formatShortDate } from "../lib/dates";

export function Library() {
  const bookmarks = useWellnessStore((s) => s.bookmarks);
  const removeBookmark = useWellnessStore((s) => s.removeBookmark);

  const grouped = {
    insight: bookmarks.filter((b) => b.refType === "insight"),
    habit: bookmarks.filter((b) => b.refType === "habit"),
    summary: bookmarks.filter((b) => b.refType === "summary"),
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
        <Typography variant="h1">saved</Typography>
      </Stack>

      {bookmarks.length === 0 ? (
        <Card elevation={1}>
          <CardContent>
            <Typography color="text.secondary">
              Bookmark insights, habits, or weekly summaries from the home
              screen to find them here.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={3}>
          {(
            [
              ["insight", "insights"],
              ["habit", "habits"],
              ["summary", "summaries"],
            ] as const
          ).map(([type, label]) => {
            const items = grouped[type];
            if (items.length === 0) return null;
            return (
              <Box key={type}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mb: 1.5, display: "block", textTransform: "uppercase" }}
                >
                  {label}
                </Typography>
                <Stack spacing={1}>
                  {items.map((b) => (
                    <Card key={b.id} elevation={1}>
                      <CardContent
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          py: 2,
                          "&:last-child": { pb: 2 },
                        }}
                      >
                        <Box
                          component={Link}
                          to={
                            b.refType === "habit"
                              ? `/habits/${b.refId}`
                              : "/"
                          }
                          sx={{
                            flex: 1,
                            textDecoration: "none",
                            color: "inherit",
                          }}
                        >
                          <Typography fontWeight={600}>{b.title}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {b.subtitle}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            saved {formatShortDate(b.savedAt)}
                          </Typography>
                        </Box>
                        <IconButton
                          size="small"
                          onClick={() => removeBookmark(b.id)}
                          aria-label="remove bookmark"
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              </Box>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
