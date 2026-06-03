import { createBrowserRouter } from "react-router";
import { Dashboard } from "./components/Dashboard";
import { Analytics } from "./components/Analytics";
import { Goals } from "./components/Goals";
import { Layout } from "./components/Layout";
import { Onboarding } from "./components/Onboarding";
import { OnboardingGuard } from "./components/OnboardingGuard";
import { HabitDetail } from "./components/HabitDetail";
import { Library } from "./components/Library";
import { Settings } from "./components/Settings";

export const router = createBrowserRouter([
  {
    Component: OnboardingGuard,
    children: [
      {
        path: "/onboarding",
        Component: Onboarding,
      },
      {
        path: "/",
        Component: Layout,
        children: [
          { index: true, Component: Dashboard },
          { path: "analytics", Component: Analytics },
          { path: "goals", Component: Goals },
        ],
      },
      {
        path: "/library",
        Component: Library,
      },
      {
        path: "/settings",
        Component: Settings,
      },
      {
        path: "/habits/:id",
        Component: HabitDetail,
      },
    ],
  },
]);
