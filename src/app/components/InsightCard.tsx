import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Bookmark from "@mui/icons-material/Bookmark";
import BookmarkBorder from "@mui/icons-material/BookmarkBorder";
import TrendingUp from "@mui/icons-material/TrendingUp";
import type { Insight } from "../store/types";

interface InsightCardProps {
  insight: Insight;
  bookmarked: boolean;
  onAction: () => void;
  onBookmark: () => void;
  onDismiss?: () => void;
}

export function InsightCard({
  insight,
  bookmarked,
  onAction,
  onBookmark,
}: InsightCardProps) {
  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 3,
        bgcolor: "rgba(200, 245, 96, 0.05)",
        border: "1px solid rgba(200, 245, 96, 0.1)",
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
      }}
    >
      <Box sx={{ display: "flex", gap: 1.5 }}>
        <Avatar sx={{ bgcolor: "rgba(200, 245, 96, 0.1)", width: 32, height: 32 }}>
          <TrendingUp sx={{ color: "primary.main", fontSize: 18 }} />
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography variant="body1" fontWeight={600} gutterBottom>
            {insight.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {insight.body}
          </Typography>
        </Box>
        <IconButton size="small" onClick={onBookmark} aria-label="bookmark">
          {bookmarked ? (
            <Bookmark sx={{ color: "primary.main", fontSize: 20 }} />
          ) : (
            <BookmarkBorder sx={{ color: "text.secondary", fontSize: 20 }} />
          )}
        </IconButton>
      </Box>
      <Button
        size="small"
        onClick={onAction}
        sx={{
          alignSelf: "flex-start",
          color: "primary.main",
          fontWeight: 700,
          textTransform: "lowercase",
          fontSize: "0.75rem",
        }}
      >
        {insight.actionLabel}
      </Button>
    </Box>
  );
}
