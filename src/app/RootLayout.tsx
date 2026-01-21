import { Outlet } from "react-router-dom";

export function RootLayout() {
  return (
    <div className="h-dvh w-full">
      <Outlet />
    </div>
  );
}