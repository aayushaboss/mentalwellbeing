import { Outlet } from "react-router";
import { BottomTabBar } from "./BottomTabBar";

export function Layout() {
  return (
    <div className="h-screen w-full max-w-[430px] mx-auto bg-background flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        <Outlet />
      </div>
      <BottomTabBar />
    </div>
  );
}
