import React, { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { setAuthToken } from "../config/api";
import { PortalLayout } from "../components/PortalLayout";
import { PublicLayout } from "../components/PublicLayout";
import { useDashboardData } from "../hooks/useDashboardData";
import { SplashPage } from "./SplashPage";
import { AccessPage } from "./AccessPage";
import { PortalRouter } from "./PortalRouter";
import { RoleLoginPage } from "./RoleLoginPage";
import { clearSession, loadSession } from "../utils/storage";

export default function App() {
  const navigate = useNavigate();
  const [session, setSession] = useState(() => {
    const s = loadSession();
    if (s?.token) setAuthToken(s.token);
    return s;
  });
  const { dashboard, loading, error, refresh } = useDashboardData();

  function handleAuth(response) {
    setAuthToken(response.token);
    setSession(response);
    navigate("/portal");
  }

  function handleLogout() {
    setAuthToken("");
    clearSession();
    setSession(null);
    navigate("/");
  }

  const combinedOrders = useMemo(() => {
    if (!dashboard || !session?.user) return [];
    const requesterId = session.user.employeeId || session.user.visitorId || session.user.username;
    return dashboard.orders.filter((order) => order.requesterId === requesterId);
  }, [dashboard, session]);

  const dashboardState = { dashboard, loading, error, refresh };

  return (
    <Routes>
      {/* Immersive Splash Page */}
      <Route path="/" element={<SplashPage />} />

      {/* Role Selection Page */}
      <Route element={<PublicLayout showHeader={false} shellClassName="auth-shell" />}>
        <Route path="/access" element={<AccessPage />} />
      </Route>

      {/* Clean auth shell — all login pages (no Tata Steel header) */}
      <Route element={<PublicLayout showHeader={false} shellClassName="auth-shell" />}>
        <Route path="/login/employee" element={<RoleLoginPage role="employee" onAuth={handleAuth} />} />
        <Route path="/login/visitor" element={<RoleLoginPage role="visitor" onAuth={handleAuth} />} />
        <Route path="/login/staff" element={<RoleLoginPage role="staff" onAuth={handleAuth} />} />
      </Route>

      {/* Portals */}
      <Route element={<PortalLayout />}>
        <Route
          path="/portal/*"
          element={
            dashboardState.loading ? (
              <main className="app-shell"><p>Loading portal data...</p></main>
            ) : (dashboardState.error || !dashboardState.dashboard) ? (
              <main className="app-shell">
                <p className="error-text">{dashboardState.error || "Session integrity check failed. Please log in again."}</p>
                <button className="primary-button" onClick={handleLogout} style={{ marginTop: '20px' }}>Back to Login</button>
              </main>
            ) : (
              <PortalRouter
                session={session}
                orders={combinedOrders}
                dashboard={dashboardState.dashboard}
                workingDates={dashboardState.dashboard.workingDates}
                onOrdersCreated={dashboardState.refresh}
                onRefresh={dashboardState.refresh}
                onLogout={handleLogout}
              />
            )
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}