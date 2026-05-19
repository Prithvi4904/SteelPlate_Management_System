import React from "react";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";

export function PublicLayout({ showHeader = true, shellClassName = "" }) {
  return (
    <main className={`app-shell ${shellClassName}`.trim()}>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      {showHeader && <Header />}
      <Outlet />
    </main>
  );
}
