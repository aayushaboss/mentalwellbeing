import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import MoreVert from "@mui/icons-material/MoreVert";
import { useState } from "react";
import type { Habit, LogStatus } from "../store/types";

interface HabitRowProps {
  habit: Habit;
  status: LogStatus | null;
  timeLabel?: string;
  onToggle: () => void;
  onSnooze?: () => void;
  onSkip?: () => void;
  onOpen?: () => void;
  showMenu?: boolean;
}

export function HabitRow({
  habit,
  status,
  timeLabel,
  onToggle,
  onSnooze,
  onSkip,
  onOpen,
  showMenu = true,
}: HabitRowProps) {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const done = status === "done";
  const snoozed = status === "snoozed";

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 3,
        bgcolor: done
          ? "rgba(200, 245, 96, 0.06)"
          : snoozed
          ? "rgba(255, 193, 7, 0.06)"
          : "rgba(255, 255, 255, 0.03)",
        display: "flex",
        alignItems: "center",
        gap: 2,
        transition: "transform 0.15s, background-color 0.2s",
        "&:active": { transform: "scale(0.98)" },
      }}
    >
      <Checkbox
        checked={done}
        onChange={onToggle}
        sx={{
          color: "rgba(255, 255, 255, 0.1)",
          transition: "transform 0.2s",
          "&.Mui-checked": {
            color: "primary.main",
            transform: "scale(1.08)",
          },
        }}
      />
      <Box
        sx={{ flex: 1, cursor: onOpen ? "pointer" : "default" }}
        onClick={onOpen}
      >
        <Typography
          variant="body1"
          fontWeight={600}
          sx={{
            color: done ? "text.secondary" : "text.primary",
            textDecoration: done ? "line-through" : "none",
          }}
        >
          {habit.title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {snoozed ? "snoozed — later today" : timeLabel ?? habit.timeLabel}
        </Typography>
      </Box>
      {showMenu && (onSnooze || onSkip) && (
        <>
          <IconButton
            size="small"
            onClick={(e) => setAnchor(e.currentTarget)}
            sx={{ color: "text.secondary" }}
          >
            <MoreVert fontSize="small" />
          </IconButton>
          <Menu
            anchorEl={anchor}
            open={Boolean(anchor)}
            onClose={() => setAnchor(null)}
          >
            {onSnooze && (
              <MenuItem
                onClick={() => {
                  onSnooze();
                  setAnchor(null);
                }}
              >
                snooze
              </MenuItem>
            )}
            {onSkip && (
              <MenuItem
                onClick={() => {
                  onSkip();
                  setAnchor(null);
                }}
              >
                skip today
              </MenuItem>
            )}
          </Menu>
        </>
      )}
    </Box>
  );
}
