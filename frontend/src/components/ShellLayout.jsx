import React from "react";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { MenuBoard } from "./MenuBoard";
import { OverviewCards } from "./OverviewCards";

export function ShellLayout({ dashboard }) {
  return (
    <main className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <Header />
      <OverviewCards dashboard={dashboard} />
      <MenuBoard weeklyMenu={dashboard.weeklyMenu} />
      <Outlet />
    </main>
  );
}
