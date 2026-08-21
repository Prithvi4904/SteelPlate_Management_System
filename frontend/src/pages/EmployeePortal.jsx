import React, { useEffect, useState } from "react";
import { BookingPanel } from "../components/BookingPanel";
import { HistoryPanel } from "../components/HistoryPanel";
import { LedgerPanel } from "../components/LedgerPanel";
import { MenuBoard } from "../components/MenuBoard";
import { ReviewPanel } from "../components/ReviewPanel";
import { ServeScannerPanel } from "../components/ServeScannerPanel";
import { CancellationPanel } from "../components/CancellationPanel";
import { HrResponsesPanel } from "../components/HrResponsesPanel";
import { RecurringOrdersPanel } from "../components/RecurringOrdersPanel";
import { api } from "../config/api";

const PAGES = [
  { key: "menu",   label: "Weekly Menu" },
  { key: "book",   label: "Place Order" },
  { key: "history",label: "History" },
  { key: "recurring_history", label: "Recurring Orders" },
  { key: "ledger", label: "Ledger" },
  { key: "cancel", label: "Cancel Order" },
  { key: "scan",   label: "Scan QR" },
  { key: "review", label: "Feedback" },
  { key: "responses", label: "HR Responses" },
];

export function EmployeePortal({ user, orders, workingDates, dashboard, onRefresh, onLogout, portalMode, setPortalMode }) {
  const [activePage, setActivePage] = useState("menu");
  
  const filteredPages = user.role === 'hr' 
    ? PAGES.filter(p => p.key !== 'responses') 
    : PAGES;

  const [summary, setSummary] = useState({ history: orders, byMonth: [], totalExpense: 0 });
  const [payments, setPayments] = useState({ totalDue: 0, months: [] });

  async function refreshSummary() {
    try {
      const [s, p] = await Promise.all([
        api.getEmployeeSummary(user.employeeId),
        api.getEmployeePayments(user.employeeId)
      ]);
      setSummary(s);
      setPayments(p);
    } catch (_) {}
  }

  useEffect(() => { refreshSummary(); }, [user.employeeId, orders.length]);

  async function handleSettle(months) {
    const result = await api.settleEmployeePayments(user.employeeId, { months });
    await onRefresh();
    await refreshSummary();
    return result;
  }

  function renderPage() {
    switch (activePage) {
      case "menu":
        return <MenuBoard weeklyMenu={dashboard.weeklyMenu} timings={dashboard.timings} />;
      case "book":
        return <BookingPanel user={user} workingDates={workingDates} onOrdersCreated={async () => { await onRefresh(); await refreshSummary(); }} />;
      case "history":
        return <HistoryPanel title="Your order history" orders={summary.history} showExpense onRefresh={null} />;
      case "recurring_history":
        const recurringOrders = summary.history.filter(o => o.source === "monthly");
        return <RecurringOrdersPanel title="Your recurring monthly orders" orders={recurringOrders} />;
      case "ledger":
        return (
          <LedgerPanel
            title="Your expense ledger"
            orders={summary.history}
            monthlySummary={summary.byMonth}
            onRefresh={async () => { await onRefresh(); await refreshSummary(); }}
            user={user}
            requireMonth={true}
          />
        );
      case "cancel":
        return <CancellationPanel onCancelled={async () => { await onRefresh(); await refreshSummary(); }} />;
      case "scan":
        return <ServeScannerPanel title="Self-Serve Station" description="" onServed={onRefresh} requireLocationScan={true} />;
      case "review":
        return <ReviewPanel onReviewAdded={refreshSummary} />;
      case "responses":
        const myId = user.employeeId || user.visitorId || user.username;
        const myReviews = (dashboard.reviews || []).filter(r => r.createdBy === myId);
        return <HrResponsesPanel reviews={myReviews} />;
      default:
        return <MenuBoard weeklyMenu={dashboard.weeklyMenu} />;
    }
  }

  return (
    <div className="ep-shell">
      <header className="ep-topbar">
        <span className="ep-brand-name">SteelPlate Employee</span>
        <select
          className="ep-nav-select"
          value={activePage}
          onChange={(e) => setActivePage(e.target.value)}
        >
          {filteredPages.map((p) => (
            <option key={p.key} value={p.key}>{p.label}</option>
          ))}
        </select>
        <div className="ep-user-strip">
          {user.role === 'hr' && portalMode && (
            <div className="mode-toggle-group" style={{ display: 'flex', background: 'var(--bg-deep)', borderRadius: '20px', padding: '2px', border: '1px solid var(--line)', marginRight: '20px' }}>
              <button 
                onClick={() => { setPortalMode('self'); localStorage.setItem("hr_portal_mode", "self"); }}
                style={{
                  padding: '4px 12px',
                  borderRadius: '18px',
                  border: 'none',
                  background: portalMode === 'self' ? 'var(--brand)' : 'transparent',
                  color: portalMode === 'self' ? 'white' : 'var(--muted)',
                  fontSize: '0.7rem',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >SELF</button>
              <button 
                onClick={() => { setPortalMode('admin'); localStorage.setItem("hr_portal_mode", "admin"); }}
                style={{
                  padding: '4px 12px',
                  borderRadius: '18px',
                  border: 'none',
                  background: portalMode === 'admin' ? 'var(--brand)' : 'transparent',
                  color: portalMode === 'admin' ? 'white' : 'var(--muted)',
                  fontSize: '0.7rem',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >ADMIN</button>
            </div>
          )}
          <span className="ep-user-name" style={{ fontWeight: 'bold' }}>
            {user.name} <small style={{ color: 'var(--muted)', fontWeight: 'normal', marginLeft: '5px' }}>[{user.employeeId}]</small>
          </span>
          <button type="button" className="ghost-button" onClick={onLogout}>Logout</button>
        </div>
      </header>

      <main className="ep-page-area">
        <div className="ep-page">
          <div className="ep-profile-block" style={{ marginBottom: '20px', padding: '16px', background: 'var(--surface)', borderRadius: '8px', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: 0 }}>{user.name}</h2>
              <p style={{ margin: '4px 0 0 0', color: 'var(--muted)', fontSize: '0.9rem' }}>
                {user.employeeId} | {user.designation || user.employeeCategory || "Employee"} | {user.department}
              </p>
            </div>
            {dashboard.timings && (
              <div style={{ textAlign: 'right', borderLeft: '1px solid var(--line)', paddingLeft: '20px' }}>
                <p style={{ margin: '0 0 8px 0', fontSize: '0.7rem', color: 'var(--muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Service Hours</p>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  {['breakfast', 'lunch', 'snacks'].map((key) => {
                    const t = dashboard.timings[key];
                    if (!t) return null;
                    return (
                      <div key={key} style={{ 
                        background: 'rgba(56, 161, 232, 0.1)', 
                        border: '1px solid rgba(56, 161, 232, 0.2)', 
                        borderRadius: '6px', 
                        padding: '4px 10px',
                        minWidth: '110px',
                        textAlign: 'center'
                      }}>
                        <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--brand)', fontWeight: '700', textTransform: 'uppercase' }}>{key}</p>
                        <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: '600', color: '#fff' }}>{t.start} - {t.end}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          
          <h2 className="ep-page-title">{filteredPages.find((p) => p.key === activePage)?.label}</h2>
          <div className="ep-page-body">
            {renderPage()}
          </div>
        </div>
      </main>
    </div>
  );
}