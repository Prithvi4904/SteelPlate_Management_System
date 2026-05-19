import React, { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../config/api";
import { CameraQrScanner } from "../components/CameraQrScanner";
import { extractTokenFromQr } from "../utils/qr";
import { useToast } from "../components/Toast";

const PAGES = [
  { key: "dashboard", label: "Overview",     icon: "⬡" },
  { key: "orders",    label: "Token Desk",   icon: "✦" },
  { key: "menu",      label: "Weekly Menu",  icon: "◈" },
  { key: "timings",   label: "Meal Timings", icon: "◷" },
];

function StatPill({ label, value }) {
  return (
    <div className="sp-stat-pill">
      <span className="sp-stat-value">{value}</span>
      <span className="sp-stat-label">{label}</span>
    </div>
  );
}

function PageHeader({ icon, kicker, title, right }) {
  return (
    <div className="sp-page-header">
      <div className="sp-page-header-left">
        <span className="sp-page-icon">{icon}</span>
        <div>
          <p className="sp-kicker">{kicker}</p>
          <h2 className="sp-page-title">{title}</h2>
        </div>
      </div>
      {right && <div className="sp-page-header-right">{right}</div>}
    </div>
  );
}

function DashboardPage({ onNavigate }) {
  const descriptions = {
    orders:  "Verify tokens and watch the live meal queue in real time.",
    menu:    "Update one day at a time with a focused day selector.",
    timings: "Adjust service windows and labels from a single form.",
  };
  return (
    <div className="sp-page sp-dashboard-page">
      <PageHeader icon="⬡" kicker="Canteen Staff" title="Quick access console" />
      <div className="sp-dash-grid">
        {PAGES.slice(1).map((c) => (
          <button
            key={c.key}
            type="button"
            className="sp-dash-card"
            onClick={() => onNavigate(c.key)}
          >
            <span className="sp-dash-icon">{c.icon}</span>
            <strong>{c.label}</strong>
            <span className="sp-dash-desc">{descriptions[c.key]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function TokenDeskPage() {
  const [staffData, setStaffData] = useState({
    activeOrders: [],
    futureOrders: [],
    summary: { 
      todayMealCount: 0, 
      breakfastCount: 0, 
      lunchCount: 0, 
      snacksCount: 0,
      confirmedCount: 0,
      servedCount: 0,
      cancelledCount: 0,
      notTakenCount: 0,
      officer:    { total: 0, bf: 0, ln: 0, sn: 0 },
      nonOfficer: { total: 0, bf: 0, ln: 0, sn: 0 },
      vendor:     { total: 0, bf: 0, ln: 0, sn: 0 },
      visitor:    { total: 0, bf: 0, ln: 0, sn: 0 },
      special:    { total: 0, bf: 0, ln: 0, sn: 0 },
      futureOrderCount: 0 
    },
  });
  const [token, setToken] = useState("");
  const [status, setStatus] = useState({ msg: "", ok: true });
  const [loading, setLoading] = useState(false);
  const [queueTab, setQueueTab] = useState("active");

  async function refresh() {
    try { const data = await api.getStaffOrders(); setStaffData(data); } catch (_) {}
  }

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 5000);
    return () => clearInterval(interval);
  }, []);

  async function handleVerify(e) {
    e.preventDefault();
    if (loading || !token.trim()) return;
    
    setLoading(true);
    setStatus({ msg: "", ok: true });

    try {
      const order = await api.verifyToken({ tokenNumber: token });
      setStatus({ msg: `Token ${order.tokenNumber} verified and served.`, ok: true });
      setToken(""); refresh();
    } catch (err) { 
      setStatus({ msg: err.message, ok: false }); 
    } finally {
      setLoading(false);
    }
  }

  const baseItems = queueTab === "active" ? staffData.activeOrders : staffData.futureOrders;
  
  const groupedOrders = useMemo(() => {
    return baseItems.reduce((acc, order) => {
      const meal = order.mealLabel || order.mealType;
      const cat = order.requesterCategory || "Visitor";
      if (!acc[meal]) acc[meal] = {};
      if (!acc[meal][cat]) acc[meal][cat] = [];
      acc[meal][cat].push(order);
      return acc;
    }, {});
  }, [baseItems]);

  return (
    <div className="sp-page sp-desk-page">
      <PageHeader
        icon="✦" kicker="Token Desk" title="Verify and serve"
        right={
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div className="sp-stats-row" style={{ justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '0.6rem', color: 'var(--brand)', fontWeight: 'bold', alignSelf: 'center', marginRight: '6px' }}>MEALS:</span>
                <StatPill label="Total" value={staffData.summary.todayMealCount} />
                <StatPill label="BF"    value={staffData.summary.breakfastCount} />
                <StatPill label="LN"    value={staffData.summary.lunchCount} />
                <StatPill label="SN"    value={staffData.summary.snacksCount} />
            </div>
            <div className="sp-stats-row" style={{ justifyContent: 'flex-end', borderTop: '1px solid var(--line)', paddingTop: '4px' }}>
                <span style={{ fontSize: '0.6rem', color: 'var(--brand)', fontWeight: 'bold', alignSelf: 'center', marginRight: '6px' }}>AUDIT:</span>
                <StatPill label="Confirm" value={staffData.summary.confirmedCount} />
                <StatPill label="Served"  value={staffData.summary.servedCount} />
                <StatPill label="Cancel"  value={staffData.summary.cancelledCount} />
                <StatPill label="Expired" value={staffData.summary.notTakenCount} />
            </div>
            <div className="sp-stats-row" style={{ justifyContent: 'flex-end', borderTop: '1px solid var(--line)', paddingTop: '4px' }}>
                <span style={{ fontSize: '0.6rem', color: 'var(--brand)', fontWeight: 'bold', alignSelf: 'center', marginRight: '6px' }}>SEGMENTS (TOTAL [BF, LN, SN]):</span>
                <StatPill label="Officer"  value={`${staffData.summary.officer?.total || 0} [${staffData.summary.officer?.bf || 0}, ${staffData.summary.officer?.ln || 0}, ${staffData.summary.officer?.sn || 0}]`} />
                <StatPill label="Non-Off"  value={`${staffData.summary.nonOfficer?.total || 0} [${staffData.summary.nonOfficer?.bf || 0}, ${staffData.summary.nonOfficer?.ln || 0}, ${staffData.summary.nonOfficer?.sn || 0}]`} />
                <StatPill label="Vendor"   value={`${staffData.summary.vendor?.total || 0} [${staffData.summary.vendor?.bf || 0}, ${staffData.summary.vendor?.ln || 0}, ${staffData.summary.vendor?.sn || 0}]`} />
                <StatPill label="Visitor"  value={`${staffData.summary.visitor?.total || 0} [${staffData.summary.visitor?.bf || 0}, ${staffData.summary.visitor?.ln || 0}, ${staffData.summary.visitor?.sn || 0}]`} />
                <StatPill label="Special"  value={`${staffData.summary.special?.total || 0} [${staffData.summary.special?.bf || 0}, ${staffData.summary.special?.ln || 0}, ${staffData.summary.special?.sn || 0}]`} />
            </div>
          </div>
        }
      />
      <div className="sp-desk-body">
        <div className="sp-verify-block">
          <p className="sp-section-label">Enter token</p>
          <form onSubmit={handleVerify} className="sp-token-form">
            <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Enter Token ID" required disabled={loading} />
            <button type="submit" className="primary-button" disabled={loading}>
              {loading ? "..." : "Verify"}
            </button>
          </form>
          {status.msg && <p className={status.ok ? "success-text" : "error-text"}>{status.msg}</p>}
        </div>
        
        <div className="sp-queue-block" style={{ flex: 2 }}>
          <div className="sp-queue-header">
            <p className="sp-section-label">Live Service Queue</p>
            <div className="sp-tab-toggle">
              <button type="button" className={queueTab === "active" ? "sp-tab-active" : ""} onClick={() => setQueueTab("active")}>Today ({staffData.activeOrders.length})</button>
              <button type="button" className={queueTab === "future" ? "sp-tab-active" : ""} onClick={() => setQueueTab("future")}>Future ({staffData.futureOrders.length})</button>
            </div>
          </div>
          
          <div className="sp-queue-list" style={{ gap: '20px' }}>
            {baseItems.length === 0 && <p className="sp-empty">No orders in this view.</p>}
            
            {Object.entries(groupedOrders).map(([meal, categories]) => (
              <div key={meal} style={{ background: 'var(--surface)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <h3 style={{ margin: '0 0 16px 0', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>{meal}</h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {Object.entries(categories).map(([category, orders]) => (
                    <div key={category}>
                      <h4 style={{ margin: '0 0 8px 0', color: 'var(--muted)', fontSize: '0.9rem', textTransform: 'capitalize' }}>{category} ({orders.length})</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '8px' }}>
                        {orders.map((o) => (
                          <button 
                            key={o._id || o.tokenNumber} 
                            type="button" 
                            className={`sp-queue-item ${o.status === 'served' ? 'served-item' : ''}`} 
                            onClick={() => o.status === 'confirmed' && setToken(o.tokenNumber)} 
                            style={{ 
                              padding: '8px', 
                              opacity: o.status === 'served' ? 0.7 : 1,
                              borderLeft: `4px solid ${o.status === 'served' ? '#2ecc71' : '#3498db'}`
                            }}
                          >
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', flex: 1, overflow: 'hidden' }}>
                              <span className="sp-token-badge">{o.tokenNumber}</span>
                              <span className="sp-queue-name" style={{ fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>{o.requesterName}</span>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 'bold', color: o.status === 'served' ? '#2ecc71' : '#3498db', textTransform: 'uppercase' }}>
                                {o.status}
                              </span>
                              <span className="sp-queue-qty">{o.quantity}×</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}



function MenuPage({ dashboard, onRefresh }) {
  const showToast = useToast();
  const days = useMemo(() => Object.keys(dashboard.weeklyMenu), [dashboard]);
  const [selectedDay, setSelectedDay] = useState(days[0] || "");
  const [weeklyMenu, setWeeklyMenu] = useState(dashboard.weeklyMenu);

  useEffect(() => { setWeeklyMenu(dashboard.weeklyMenu); setSelectedDay(Object.keys(dashboard.weeklyMenu)[0] || ""); }, [dashboard]);

  const meals = weeklyMenu[selectedDay] || {};
  function updateItem(mealType, value) {
    const items = value.split(",").map((s) => s.trim()).filter(Boolean);
    setWeeklyMenu((cur) => ({ ...cur, [selectedDay]: { ...cur[selectedDay], [mealType]: items } }));
  }
  async function save() {
    try { 
      await api.updateWeeklyMenu({ weeklyMenu }); 
      showToast("Menu saved successfully!");
      if (onRefresh) onRefresh();
    }
    catch (err) { showToast(err.message, "error"); }
  }

  return (
    <div className="sp-page sp-menu-page">
      <PageHeader icon="◈" kicker="Weekly Menu" title="Edit day menu"
        right={
          <div className="sp-select-wrap">
            <label className="sp-select-label">Day</label>
            <select value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)}>
              {days.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        }
      />
      <div className="sp-menu-body">
        {Object.entries(meals).map(([mealType, items]) => (
          <div key={mealType} className="sp-menu-field">
            <label className="sp-field-label">{mealType}</label>
            <textarea value={items.join(", ")} onChange={(e) => updateItem(mealType, e.target.value)} placeholder="Comma-separated items" />
          </div>
        ))}
      </div>
      <div className="sp-page-footer">
        <button type="button" className="primary-button" onClick={save}>Save Menu</button>
      </div>
    </div>
  );
}

function TimingsPage({ dashboard, onRefresh }) {
  const showToast = useToast();
  const mealKeys = useMemo(() => Object.keys(dashboard.mealConfig), [dashboard]);
  const [mealConfig, setMealConfig] = useState(dashboard.mealConfig);
  const [selected, setSelected] = useState(mealKeys[0] || "");

  useEffect(() => { setMealConfig(dashboard.mealConfig); }, [dashboard]);

  const meal = mealConfig[selected];
  function update(field, value) {
    setMealConfig((cur) => ({ ...cur, [selected]: { ...cur[selected], [field]: field === "label" ? value : Number(value) } }));
  }
  async function save() {
    try { 
      await api.updateMealConfig({ mealConfig }); 
      showToast("Timings saved successfully!");
      if (onRefresh) onRefresh();
    }
    catch (err) { showToast(err.message, "error"); }
  }

  if (!meal) return null;
  const fields = [
    { key: "label",         label: "Label",            type: "text"   },
    { key: "startHour",     label: "Start Hour",       type: "number" },
    { key: "endHour",       label: "End Hour",         type: "number" },
    { key: "cutoffMinutes", label: "Cutoff (minutes)", type: "number" },
  ];

  return (
    <div className="sp-page sp-timings-page">
      <PageHeader icon="◷" kicker="Meal Timings" title="Adjust service window"
        right={
          <div className="sp-select-wrap">
            <label className="sp-select-label">Meal</label>
            <select value={selected} onChange={(e) => setSelected(e.target.value)}>
              {mealKeys.map((k) => <option key={k} value={k}>{mealConfig[k].label}</option>)}
            </select>
          </div>
        }
      />
      <div className="sp-timings-body">
        {fields.map(({ key, label, type }) => (
          <div key={key} className="sp-timing-field">
            <label className="sp-field-label">{label}</label>
            <input type={type} value={meal[key]} onChange={(e) => update(key, e.target.value)} />
          </div>
        ))}
      </div>
      <div className="sp-page-footer">
        <button type="button" className="primary-button" onClick={save}>Save Timings</button>
      </div>
    </div>
  );
}

export function StaffPortal({ user, dashboard, onRefresh, onLogout }) {
  const [activePage, setActivePage] = useState(() => {
    return sessionStorage.getItem("staffActivePage") || "dashboard";
  });

  const handlePageChange = (page) => {
    setActivePage(page);
    sessionStorage.setItem("staffActivePage", page);
  };

  function renderPage() {
    switch (activePage) {
      case "dashboard": return <DashboardPage onNavigate={handlePageChange} />;
      case "orders":    return <TokenDeskPage />;
      case "menu":      return <MenuPage dashboard={dashboard} onRefresh={onRefresh} />;
      case "timings":   return <TimingsPage dashboard={dashboard} onRefresh={onRefresh} />;
      default:          return <DashboardPage onNavigate={handlePageChange} />;
    }
  }

  return (
    <div className="sp-shell">
      <header className="sp-topbar">
        <div className="sp-brand">
          <span className="sp-brand-dot" />
          <span className="sp-brand-name">SteelPlate</span>
        </div>

        <nav className="sp-nav-pills">
          {PAGES.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`sp-nav-pill${activePage === p.key ? " sp-nav-active" : ""}`}
              onClick={() => handlePageChange(p.key)}
            >
              <span className="sp-pill-icon">{p.icon}</span>
              {p.label}
            </button>
          ))}
        </nav>

        <select
          className="sp-nav-dropdown"
          value={activePage}
          onChange={(e) => handlePageChange(e.target.value)}
        >
          {PAGES.map((p) => (
            <option key={p.key} value={p.key}>{p.icon} {p.label}</option>
          ))}
        </select>

        <div className="sp-user-strip">
          <span className="sp-user-name">{user.name}</span>
          <button type="button" className="ghost-button" onClick={onLogout}>Logout</button>
        </div>
      </header>

      <main className="sp-page-area">
        {renderPage()}
      </main>
    </div>
  );
}