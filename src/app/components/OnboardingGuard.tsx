import { useEffect, useRef } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { useWellnessStore } from "../store/wellnessStore";

export function OnboardingGuard() {
  const navigate = useNavigate();
  const location = useLocation();
  const replayHandled = useRef(false);
  const completed = useWellnessStore(
    (s) => s.profile.onboardingCompletedAt
  );
  const replayOnboarding = useWellnessStore((s) => s.replayOnboarding);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("replay") === "1" && !replayHandled.current) {
      replayHandled.current = true;
      replayOnboarding();
      navigate("/onboarding", { replace: true });
      return;
    }

    if (!completed && !location.pathname.startsWith("/onboarding")) {
      navigate("/onboarding", { replace: true });
    }
    if (completed && location.pathname.startsWith("/onboarding")) {
      navigate("/", { replace: true });
    }
  }, [
    completed,
    location.pathname,
    location.search,
    navigate,
    replayOnboarding,
  ]);

  return <Outlet />;
}

export function RootRedirect() {
  const navigate = useNavigate();
  const completed = useWellnessStore(
    (s) => s.profile.onboardingCompletedAt
  );

  useEffect(() => {
    navigate(completed ? "/" : "/onboarding", { replace: true });
  }, [completed, navigate]);

  return null;
}
