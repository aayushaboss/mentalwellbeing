import { useLocation, useNavigate } from "react-router";
import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import { Home, TrendingUp, FlagCircle } from "@mui/icons-material";

export function BottomTabBar() {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { to: "/", label: "home", icon: Home },
    { to: "/analytics", label: "analytics", icon: TrendingUp },
    { to: "/goals", label: "goals", icon: FlagCircle },
  ];

  const currentTab = tabs.findIndex((tab) => {
    if (tab.to === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(tab.to);
  });

  return (
    <BottomNavigation
      value={currentTab}
      onChange={(_, newValue) => {
        navigate(tabs[newValue].to);
      }}
      showLabels
      sx={{
        bgcolor: 'background.paper',
        borderTop: '1px solid',
        borderColor: 'divider',
        px: 3,
        py: 2,
        '& .MuiBottomNavigationAction-root': {
          color: 'text.secondary',
          minWidth: 0,
          gap: 0.75,
          '&.Mui-selected': {
            color: 'primary.main',
          },
        },
        '& .MuiBottomNavigationAction-label': {
          fontSize: '0.625rem',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          '&.Mui-selected': {
            fontSize: '0.625rem',
          },
        },
      }}
    >
      {tabs.map((tab) => (
        <BottomNavigationAction
          key={tab.to}
          label={tab.label}
          icon={<tab.icon sx={{ fontSize: 24 }} />}
        />
      ))}
    </BottomNavigation>
  );
}
