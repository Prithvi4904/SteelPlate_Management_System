import React, { useState } from "react";
import { BookingPanel } from "../components/BookingPanel";
import { LedgerPanel } from "../components/LedgerPanel";
import { MenuBoard } from "../components/MenuBoard";
import { QrPreview } from "../components/QrPreview";
import { CancellationPanel } from "../components/CancellationPanel";
import { ServeScannerPanel } from "../components/ServeScannerPanel";

const PAGES = [
  { key: "menu",   label: "Weekly Menu" },
  { key: "book",   label: "Place Order" },
  { key: "ledger", label: "History" },
  { key: "cancel", label: "Cancel Order" },
  { key: "scan",   label: "Scan QR" },
];

export function VisitorPortal({ user, orders, workingDates, dashboard, onRefresh, onLogout }) {
  const [activePage, setActivePage] = useState("menu");

  function buildVisitorMonths(orders) {
    const summary = orders.reduce((acc, order) => {
      const month = order.billingMonth || order.date.slice(0, 7);
      if (!acc[month]) {
        acc[month] = { month, originalCost: 0, companyContribution: 0, payableAmount: 0, amount: 0, pendingAmount: 0 };
      }

      if (order.status !== "cancelled") {
        const orig = Number(order.originalPrice || order.totalAmount || 0);
        const contrib = Number(order.companyContribution || 0);
        const pay = Number(order.payableAmount || order.totalAmount || 0);
        const pending = (order.paymentStatus === "pending" || order.paymentStatus === "due") ? pay : 0;

        acc[month].originalCost += orig;
        acc[month].companyContribution += contrib;
        acc[month].payableAmount += pay;
        acc[month].amount += pay;
        acc[month].pendingAmount += pending;
      }
      return acc;
    }, {});
    return Object.values(summary).sort((a, b) => b.month.localeCompare(a.month));
  }

  function renderPage() {
    switch (activePage) {
      case "menu":
        return <MenuBoard weeklyMenu={dashboard.weeklyMenu} timings={dashboard.timings} />;
      case "book":
        return <BookingPanel user={user} workingDates={workingDates} onOrdersCreated={onRefresh} />;
      case "ledger":
        return (
          <LedgerPanel
            title="Your meal history"
            orders={orders}
            monthlySummary={buildVisitorMonths(orders)}
            showExpense
            onRefresh={onRefresh}
            user={user}
            requireMonth={true}
          />
        );
      case "cancel":
        return <CancellationPanel onCancelled={onRefresh} />;
      case "scan":
        return <ServeScannerPanel title="Scan meal QR" description="" onServed={onRefresh} />;
      default:
        return <MenuBoard weeklyMenu={dashboard.weeklyMenu} />;
    }
  }

  return (
    <div className="vp-shell">
      <header className="vp-topbar">
        <span className="vp-brand-name">SteelPlate Visitor</span>
        <select
          className="vp-nav-select"
          value={activePage}
          onChange={(e) => setActivePage(e.target.value)}
        >
          {PAGES.map((p) => (
            <option key={p.key} value={p.key}>{p.label}</option>
          ))}
        </select>
        <div className="vp-user-logout">
          <span className="vp-user-name">{user.visitorId}</span>
          <button type="button" className="ghost-button" onClick={onLogout}>Logout</button>
        </div>
      </header>

      <main className="vp-page-area">
        <div className="vp-page">
          <div className="ep-profile-block" style={{ marginBottom: '20px', padding: '16px', background: 'var(--surface)', borderRadius: '8px', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: 0 }}>{user.name}</h2>
              <p style={{ margin: '4px 0 0 0', color: 'var(--muted)', fontSize: '0.9rem' }}>
                {user.visitorId} | {user.designation || "Visitor"}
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

          <h2 className="vp-page-title">{PAGES.find((p) => p.key === activePage)?.label}</h2>
          <div className="vp-page-body">
            {renderPage()}
          </div>
        </div>
      </main>
    </div>
  );
}