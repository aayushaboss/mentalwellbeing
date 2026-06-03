import { useState } from "react";
import { Link, useNavigate } from "react-router";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import { ArrowBack } from "@mui/icons-material";
import { useWellnessStore } from "../store/wellnessStore";
import { shareProgress } from "../lib/share";

export function Settings() {
  const navigate = useNavigate();
  const profile = useWellnessStore((s) => s.profile);
  const habits = useWellnessStore((s) => s.habits);
  const logs = useWellnessStore((s) => s.logs);
  const setDisplayName = useWellnessStore((s) => s.setDisplayName);
  const resetAll = useWellnessStore((s) => s.resetAll);
  const replayOnboarding = useWellnessStore((s) => s.replayOnboarding);
  const exportData = useWellnessStore((s) => s.exportData);

  const [name, setName] = useState(profile.displayName);
  const [snack, setSnack] = useState("");

  const handleExport = async () => {
    const data = exportData();
    try {
      await navigator.clipboard.writeText(data);
      setSnack("data copied to clipboard");
    } catch {
      setSnack("export failed");
    }
  };

  const handleShare = async () => {
    const result = await shareProgress(profile, habits, logs);
    setSnack(
      result === "shared"
        ? "shared successfully"
        : result === "copied"
        ? "copied to clipboard"
        : "could not share"
    );
  };

  const handleReset = () => {
    if (
      window.confirm(
        "Reset all data? This clears habits, logs, and bookmarks."
      )
    ) {
      resetAll();
      navigate("/onboarding");
    }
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
        <Typography variant="h1">settings</Typography>
      </Stack>

      <Stack spacing={2}>
        <Card elevation={1}>
          <CardContent>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              profile
            </Typography>
            <TextField
              fullWidth
              label="display name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setDisplayName(name)}
              sx={{ mt: 1 }}
            />
          </CardContent>
        </Card>

        <Card elevation={1}>
          <CardContent>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              share & data
            </Typography>
            <Stack spacing={1.5} sx={{ mt: 2 }}>
              <Button
                variant="contained"
                onClick={handleShare}
                sx={{
                  textTransform: "lowercase",
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                }}
              >
                share progress
              </Button>
              <Button
                variant="outlined"
                onClick={handleExport}
                sx={{ textTransform: "lowercase" }}
              >
                export data (json)
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Card elevation={1}>
          <CardContent>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              onboarding
            </Typography>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => {
                replayOnboarding();
                navigate("/onboarding");
              }}
              sx={{ mt: 1, textTransform: "lowercase" }}
            >
              replay onboarding
            </Button>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5, display: "block" }}>
              Keeps your habits and history. Walk through setup again.
            </Typography>
          </CardContent>
        </Card>

        <Card elevation={1}>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Phase 2: invite friends, cloud sync, and wearable integration.
            </Typography>
          </CardContent>
        </Card>

        <Button
          color="error"
          variant="outlined"
          onClick={handleReset}
          sx={{ textTransform: "lowercase" }}
        >
          reset all data
        </Button>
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
