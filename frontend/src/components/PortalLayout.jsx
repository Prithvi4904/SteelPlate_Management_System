import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Header } from "./Header";
import { loadSession } from "../utils/storage";

export function PortalLayout() {
  const location = useLocation();
  const role = loadSession()?.user?.role;
  const showHeader = /^\/portal(?:\/dashboard)?\/?$/.test(location.pathname) && role !== "employee" && role !== "staff";
  const shellClassName = `app-shell${role === "staff" ? " staff-shell-host" : ""}`;

  return (
    <main className={shellClassName}>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      {showHeader && <Header />}
      <Outlet />
    </main>
  );
}
