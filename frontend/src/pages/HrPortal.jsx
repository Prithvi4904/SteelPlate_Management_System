import React, { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { BookingPanel } from "../components/BookingPanel";
import { BulkOrderPanel } from "../components/BulkOrderPanel";
import { HistoryPanel } from "../components/HistoryPanel";
import { LedgerPanel } from "../components/LedgerPanel";
import { OverviewCards } from "../components/OverviewCards";
import { SettingsEditor } from "../components/SettingsEditor";
import { OfflineUploadPanel } from "../components/OfflineUploadPanel";
import { SpecialOrderPanel } from "../components/SpecialOrderPanel";
import { BulkPaymentSettlement } from "../components/BulkPaymentSettlement";
import { EmployeePortal } from "./EmployeePortal";
import { api, API_BASE_URL } from "../config/api";
import { useToast } from "../components/Toast";
import {
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
  LineChart, Line, LabelList, ReferenceLine
} from 'recharts';

const CHART_COLORS = ['#38a1e8', '#8ef7c6', '#ffaea1', '#acc4da', '#0f6eb3', '#00d4ff'];



function VisualAnalyticsPage({ chartData }) {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const filteredData = React.useMemo(() => {
    if (!chartData?.trendData) return [];
    return chartData.trendData.filter(d => {
      if (fromDate && d.name < fromDate) return false;
      if (toDate && d.name > toDate) return false;
      return true;
    });
  }, [chartData?.trendData, fromDate, toDate]);

  const stats = React.useMemo(() => {
    if (filteredData.length === 0) return { breakfast: 0, lunch: 0, snacks: 0 };
    const sums = filteredData.reduce((acc, d) => ({
      breakfast: acc.breakfast + (d.breakfast || 0),
      lunch: acc.lunch + (d.lunch || 0),
      snacks: acc.snacks + (d.snacks || 0)
    }), { breakfast: 0, lunch: 0, snacks: 0 });
    return sums;
  }, [filteredData]);

  const yTicks = React.useMemo(() => {
    if (filteredData.length === 0) return [0, 1, 2, 3, 4, 5];
    const maxVal = Math.max(...filteredData.map(d => Math.max(d.breakfast || 0, d.lunch || 0, d.snacks || 0)));

    let step = 1;
    if (maxVal > 100) step = 20;
    else if (maxVal > 30) step = 5; // Only start grouping after 30

    const ticks = [];
    for (let i = 0; i <= maxVal + step; i += step) {
      ticks.push(i);
    }
    // Safety: Always ensure 1 is there if we are in a low range
    if (maxVal <= 30 && !ticks.includes(1)) ticks.push(1);
    return ticks.sort((a, b) => a - b);
  }, [filteredData]);

  const uniqueYValues = React.useMemo(() => {
    if (filteredData.length === 0) return [];
    const vals = new Set();
    filteredData.forEach(d => {
      if (d.breakfast) vals.add(d.breakfast);
      if (d.lunch) vals.add(d.lunch);
      if (d.snacks) vals.add(d.snacks);
    });
    return Array.from(vals).sort((a, b) => a - b);
  }, [filteredData]);

  const alignmentValues = React.useMemo(() => {
    if (filteredData.length === 0) return [];
    const aligns = new Set();
    filteredData.forEach(d => {
      // If all three meals exist and are the same value
      if (d.breakfast && d.breakfast === d.lunch && d.lunch === d.snacks) {
        aligns.add(d.breakfast);
      }
    });
    return Array.from(aligns);
  }, [filteredData]);

  if (!chartData) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading analytics...</div>;

  return (
    <div className="hp-page-content" style={{ paddingBottom: '40px' }}>
      <div className="panel" style={{ padding: '24px', marginBottom: '30px' }}>
        <div className="panel-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <p className="eyebrow">Trend Explorer</p>
            <h2 style={{ margin: 0 }}>Meal Consumption Trends</h2>
          </div>

          <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.7rem', color: 'var(--brand)', fontWeight: 'bold' }}>FROM DATE</label>
              <input
                type="date"
                value={fromDate}
                onChange={e => setFromDate(e.target.value)}
                max={toDate || undefined}
                style={{
                  background: 'var(--bg-deep)',
                  color: 'white',
                  border: '1px solid var(--line)',
                  padding: '8px',
                  borderRadius: '6px',
                  colorScheme: 'dark',
                  cursor: 'pointer',
                  width: '160px'
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.7rem', color: 'var(--brand)', fontWeight: 'bold' }}>TO DATE</label>
              <input
                type="date"
                value={toDate}
                onChange={e => setToDate(e.target.value)}
                min={fromDate || undefined}
                style={{
                  background: 'var(--bg-deep)',
                  color: 'white',
                  border: '1px solid var(--line)',
                  padding: '8px',
                  borderRadius: '6px',
                  colorScheme: 'dark',
                  cursor: 'pointer',
                  width: '160px'
                }}
              />
            </div>
            {(fromDate || toDate) && (
              <button
                onClick={() => { setFromDate(""); setToDate(""); }}
                style={{ marginTop: '18px', background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold' }}
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        <div style={{ height: '400px', width: '100%', minHeight: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={filteredData} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="0" stroke="rgba(255,255,255,0.1)" vertical={true} horizontal={false} strokeWidth={1} />
              <XAxis
                dataKey="name"
                stroke="#acc4da"
                fontSize={10}
                tick={{ fill: '#acc4da' }}
                interval="preserveStartEnd"
                tickLine={{ stroke: '#acc4da', strokeWidth: 1 }}
                axisLine={{ stroke: '#acc4da', strokeWidth: 1 }}
              />
              <YAxis
                stroke="#acc4da"
                fontSize={10}
                tick={{ fill: '#acc4da' }}
                ticks={yTicks}
                domain={[0, 'auto']}
                padding={{ bottom: 10 }}
                tickLine={{ stroke: '#acc4da', strokeWidth: 1 }}
                axisLine={{ stroke: '#acc4da', strokeWidth: 1 }}
              />
              <Tooltip
                cursor={{ stroke: 'var(--brand)', strokeWidth: 2 }}
                contentStyle={{ background: 'var(--bg-deep)', border: '1px solid var(--line)', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.4)' }}
              />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '0.9rem', fontWeight: 'bold' }} />

              {/* Dynamic Cutting Lines for Every Point Value */}
              {uniqueYValues.map(val => {
                const isAligned = alignmentValues.includes(val);
                return (
                  <ReferenceLine
                    key={val}
                    y={val}
                    stroke={isAligned ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.15)"}
                    strokeWidth={isAligned ? 2 : 1}
                    strokeDasharray="0"
                    label={isAligned ? { position: 'left', value: '≡', fill: 'white', fontSize: 14, fontWeight: 'bold' } : null}
                  />
                );
              })}

              {/* Peak Lines - More prominent */}
              {filteredData.length > 0 && (() => {
                const maxBF = Math.max(...filteredData.map(d => d.breakfast || 0));
                const maxLN = Math.max(...filteredData.map(d => d.lunch || 0));
                const maxSN = Math.max(...filteredData.map(d => d.snacks || 0));

                return (
                  <>
                    {maxBF > 0 && <ReferenceLine y={maxBF} label={{ position: 'right', value: `Peak: ${maxBF}`, fill: '#38a1e8', fontSize: 10, fontWeight: '800' }} stroke="#38a1e8" strokeDasharray="0" strokeWidth={2} strokeOpacity={0.8} />}
                    {maxLN > 0 && <ReferenceLine y={maxLN} label={{ position: 'right', value: `Peak: ${maxLN}`, fill: '#ffaea1', fontSize: 10, fontWeight: '800' }} stroke="#ffaea1" strokeDasharray="0" strokeWidth={2} strokeOpacity={0.8} />}
                    {maxSN > 0 && <ReferenceLine y={maxSN} label={{ position: 'right', value: `Peak: ${maxSN}`, fill: '#8ef7c6', fontSize: 10, fontWeight: '800' }} stroke="#8ef7c6" strokeDasharray="0" strokeWidth={2} strokeOpacity={0.8} />}
                  </>
                );
              })()}

              <Line name="Breakfast" type="monotone" dataKey="breakfast" stroke="#38a1e8" strokeWidth={3} dot={{ r: 4, fill: '#38a1e8', stroke: 'white', strokeWidth: 1 }} activeDot={{ r: 7, stroke: 'white', strokeWidth: 2 }}>
                <LabelList dataKey="breakfast" position="top" style={{ fill: '#38a1e8', fontSize: 10, fontWeight: '800' }} offset={12} />
              </Line>
              <Line name="Lunch" type="monotone" dataKey="lunch" stroke="#ffaea1" strokeWidth={3} dot={{ r: 4, fill: '#ffaea1', stroke: 'white', strokeWidth: 1 }} activeDot={{ r: 7, stroke: 'white', strokeWidth: 2 }}>
                <LabelList dataKey="lunch" position="top" style={{ fill: '#ffaea1', fontSize: 10, fontWeight: '800' }} offset={12} />
              </Line>
              <Line name="Snacks" type="monotone" dataKey="snacks" stroke="#8ef7c6" strokeWidth={3} dot={{ r: 4, fill: '#8ef7c6', stroke: 'white', strokeWidth: 1 }} activeDot={{ r: 7, stroke: 'white', strokeWidth: 2 }}>
                <LabelList dataKey="snacks" position="top" style={{ fill: '#8ef7c6', fontSize: 10, fontWeight: '800' }} offset={12} />
              </Line>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="overview-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
        <article className="metric-card" style={{ borderLeft: '4px solid #38a1e8' }}>
          <p>Total Breakfast</p>
          <strong>{stats.breakfast}</strong>
          <span>In Selected Range</span>
        </article>
        <article className="metric-card" style={{ borderLeft: '4px solid #ffaea1' }}>
          <p>Total Lunch</p>
          <strong>{stats.lunch}</strong>
          <span>In Selected Range</span>
        </article>
        <article className="metric-card" style={{ borderLeft: '4px solid #8ef7c6' }}>
          <p>Total Snacks</p>
          <strong>{stats.snacks}</strong>
          <span>In Selected Range</span>
        </article>
      </div>
    </div>
  );
}

function HrDashboard({ summary, user, globalMonth, setGlobalMonth }) {
  if (!summary || !summary.costsByCategory) return <p>Loading dashboard...</p>;

  const [sopAcknowledged, setSopAcknowledged] = useState(localStorage.getItem("sop_downloaded") === "true");

  const handleDownloadSop = async () => {
    try {
      const { api } = await import("../config/api");
      const blob = await api.downloadExcelTemplate();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Offline_Recovery_Template.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setSopAcknowledged(true);
      localStorage.setItem("sop_downloaded", "true");
    } catch (error) {
      console.error("Template download failed:", error);
    }
  };

  return (
    <>
      <div className="panel" style={{ marginBottom: '20px', padding: '24px', background: 'linear-gradient(135deg, rgba(56, 161, 232, 0.1), transparent)' }}>
        <p className="eyebrow">HR Administrator Profile</p>
        <h2 style={{ margin: 0 }}>Welcome back, {user?.name || "Administrator"}</h2>
        <p style={{ margin: '8px 0 0', color: 'var(--muted)' }}>
          Session active for employee ID: <strong style={{ color: 'var(--brand)' }}>{user?.employeeId}</strong>
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px', background: 'var(--surface-soft)', padding: '20px', borderRadius: '12px', border: '1px solid var(--line)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <h3 style={{ margin: 0 }}>Operational Financial Audit</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-deep)', padding: '6px 14px', borderRadius: '20px', border: '1px solid var(--brand)' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--brand)' }}>PERIOD:</span>
            <select
              value={globalMonth}
              onChange={(e) => setGlobalMonth(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'white', fontWeight: '700', cursor: 'pointer', outline: 'none', fontSize: '0.9rem' }}
            >
              <option value="" style={{ background: 'var(--bg-deep)' }}>-- Select Month --</option>
              {summary.orderAnalytics?.map(row => (
                <option key={row.month} value={row.month} style={{ background: 'var(--bg-deep)' }}>
                  {new Date(row.month + "-01").toLocaleString('en-IN', { month: 'long', year: 'numeric' }).toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.85rem' }}>Select a month to sync charts and breakdown</p>
      </div>

      {!globalMonth ? (
        <div style={{ textAlign: 'center', padding: '100px 40px', color: 'var(--muted)' }}>
          <p>Please select an audit period from the dropdown above to view financial analytics.</p>
        </div>
      ) : (
        <>
          {!sopAcknowledged && (
            <div style={{ background: '#fff5f5', border: '1px solid #feb2b2', padding: '16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ color: '#c53030', margin: 0 }}>⚠️ Emergency SOP Required</h4>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem' }}>Please download and save the Offline Recovery Template to your desktop for use during system downtime.</p>
              </div>
              <button onClick={handleDownloadSop} className="primary-button" style={{ background: '#c53030' }}>Download Template Now</button>
            </div>
          )}

          <div style={{ marginBottom: '20px' }}>
            <h3>Company Cost Breakdown (By Category) - {new Date(globalMonth + "-01").toLocaleString('en-IN', { month: 'long', year: 'numeric' })}</h3>
          </div>
          <section className="overview-grid hr-search-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
            {summary.costsByCategory?.map(cat => (
              <article className="metric-card" key={cat.category}>
                <p style={{ textTransform: 'capitalize' }}>{cat.category === "Special Guest (Offline)" || cat.category === "All Company Beared Cost and Orders" ? "All Company Beared Cost & Orders" : cat.category}</p>
                <strong>Rs. {Number(cat.companyContribution || 0).toFixed(2)}</strong>
                <span style={{ display: 'block', marginTop: '4px' }}>Actual Cost: Rs. {Number(cat.actualCost || 0).toFixed(2)}</span>
                <span>Meals Ordered: {cat.orders} <small style={{ color: 'var(--muted)' }}>(BF:{cat.bf} LN:{cat.ln} SN:{cat.sn})</small></span>
              </article>
            ))}
          </section>

          {(() => {
            const row = summary.orderAnalytics?.find(r => r.month === globalMonth);
            if (!row) return null;
            return (
              <>
                <div style={{ marginTop: '40px', marginBottom: '20px' }}>
                  <h3>Analytical Summary for Selected Period</h3>
                </div>
                <div className="table-shell">
                  <table>
                    <thead>
                      <tr>
                        <th>Month</th>
                        <th className="num">BF</th>
                        <th className="num">LN</th>
                        <th className="num">SN</th>
                        <th className="num">Officer</th>
                        <th className="num">Non-Off</th>
                        <th className="num">Vendor</th>
                        <th className="num">Visitor</th>
                        <th className="num">Special</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ background: 'rgba(56, 161, 232, 0.05)', borderLeft: '4px solid var(--brand)' }}>
                        <td style={{ fontWeight: '700', color: 'var(--brand)' }}>{row.month}</td>
                        <td className="num">{row.meals.breakfast.qty} <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>({row.meals.breakfast.people})</span></td>
                        <td className="num">{row.meals.lunch.qty} <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>({row.meals.lunch.people})</span></td>
                        <td className="num">{row.meals.snacks.qty} <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>({row.meals.snacks.people})</span></td>
                        <td className="num" style={{ color: '#38a1e8', fontWeight: 'bold' }}>
                          {row.roles["Officer"]?.qty || 0} <span style={{ color: 'var(--muted)', fontSize: '0.8rem', fontWeight: 'normal' }}>({row.roles["Officer"]?.people || 0})</span>
                        </td>
                        <td className="num">
                          {row.roles["Non-Officer"]?.qty || 0} <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>({row.roles["Non-Officer"]?.people || 0})</span>
                        </td>
                        <td className="num">
                          {row.roles["Vendor Employee"]?.qty || 0} <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>({row.roles["Vendor Employee"]?.people || 0})</span>
                        </td>
                        <td className="num">
                          {(row.roles["visitor"]?.qty || row.roles["Visitor"]?.qty || 0)}
                          <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}> ({row.roles["visitor"]?.people || row.roles["Visitor"]?.people || 0})</span>
                        </td>
                        <td className="num" style={{ color: 'var(--success)' }}>
                          {(row.roles["Special Guest (Offline)"]?.qty || row.roles["All Company Beared Cost and Orders"]?.qty || row.roles["Special"]?.qty || 0)}
                          <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}> ({(row.roles["Special Guest (Offline)"]?.people || row.roles["All Company Beared Cost and Orders"]?.people || row.roles["Special"]?.people || 0)})</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </>
            );
          })()}
        </>
      )}


    </>
  );
}

function VisitorPaymentsMasterPage({ orders = [] }) {
  const [monthFilter, setMonthFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [mealFilter, setMealFilter] = useState("");

  const availableMonths = [...new Set(orders.map(o => o.billingMonth || o.date.substring(0, 7)))].sort((a, b) => b.localeCompare(a));
  const availableDates = [...new Set(orders.map(o => o.date))].sort((a, b) => b.localeCompare(a));

  const showRecords = Boolean(monthFilter || dateFilter);

  const filtered = showRecords ? orders.filter(o => {
    if (o.status === "cancelled") return false;
    const rMonth = o.billingMonth || o.date.substring(0, 7);
    const rMeal = (o.mealType || "").toLowerCase();

    if (dateFilter && o.date !== dateFilter) return false;
    if (monthFilter && rMonth !== monthFilter) return false;
    if (mealFilter && rMeal !== mealFilter) return false;
    return true;
  }) : [];

  const totalCollected = filtered.reduce((sum, o) => sum + parseFloat(o.paidAmount || o.payableAmount || 0), 0);

  return (
    <section className="panel">
      <div className="panel-heading split">
        <div>
          <p className="eyebrow">Financial Audit</p>
          <h2>Visitor Spot Payments</h2>
        </div>
        <div className="amount-chip">Total Incurred: Rs. {totalCollected.toFixed(2)}</div>
      </div>

      <div className="inline-form" style={{ marginBottom: '24px', display: 'flex', gap: '20px', flexWrap: 'wrap', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
        <label>
          <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '4px' }}>Filter Month</span>
          <select value={monthFilter} onChange={e => { setMonthFilter(e.target.value); setDateFilter(""); }} style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border)', background: 'var(--surface)', minWidth: '120px' }}>
            <option value="">All Months</option>
            {availableMonths.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>

        <label>
          <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '4px' }}>Filter Date</span>
          <select value={dateFilter} onChange={e => { setDateFilter(e.target.value); setMonthFilter(e.target.value.substring(0, 7)); }} style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border)', background: 'var(--surface)', minWidth: '120px' }}>
            <option value="">All Dates</option>
            {availableDates.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>

        <label>
          <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '4px' }}>Meal Type</span>
          <select value={mealFilter} onChange={e => setMealFilter(e.target.value)} style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border)', background: 'var(--surface)' }}>
            <option value="">All Meals</option>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="snacks">Snacks</option>
          </select>
        </label>

        {(monthFilter || dateFilter || mealFilter) && (
          <button className="ghost-button" onClick={() => { setMonthFilter(""); setDateFilter(""); setMealFilter(""); }} style={{ alignSelf: 'flex-end' }}>Clear Filters</button>
        )}
      </div>

      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Visitor ID</th>
              <th>Name</th>
              <th>Meal</th>
              <th className="num">Paid</th>
              <th>Status</th>
              <th>Referred By</th>
              <th>Token Number</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(o => {
              const referredBy = o.reason?.split('|').pop()?.replace('Approved by:', '').trim() || 'Direct';
              return (
                <tr key={o.id}>
                  <td>{o.date}</td>
                  <td className="mono">{o.requesterId}</td>
                  <td>{o.requesterName}</td>
                  <td>{o.mealLabel}</td>
                  <td className="num" style={{ fontWeight: 'bold', color: 'var(--brand)' }}>Rs. {parseFloat(o.paidAmount || o.payableAmount || 0).toFixed(2)}</td>
                  <td><span className={`status-badge ${o.status}`}>{o.status.replace('_', ' ')}</span></td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{referredBy}</td>
                  <td className="mono" style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>{o.tokenNumber}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>
                  {!showRecords
                    ? "Please select a month or date to view visitor spot payments."
                    : "No visitor payments found for the selected filters."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function EmployeeSearchPage({ user }) {
  const [employeeId, setEmployeeId] = useState("");
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("");

  async function search(event) {
    event.preventDefault();
    try {
      const data = await api.getEmployeeSummary(employeeId.trim().toUpperCase());
      setResult(data);
      setStatus("");
    } catch (error) {
      setResult(null);
      setStatus(error.message);
    }
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <p className="eyebrow">Employee Search</p>
        <h2>Search employee history by employee ID</h2>
      </div>
      <form onSubmit={search} className="inline-form">
        <input value={employeeId} onChange={(event) => setEmployeeId(event.target.value)} placeholder="Enter employee ID like TSC1001" required />
        <button type="submit" className="primary-button">Search</button>
      </form>
      {status && <p className="error-text">{status}</p>}
      {result && result.user && (
        <div className="panel" style={{ marginBottom: '20px', padding: '20px', background: 'var(--surface-soft)', border: '1px solid var(--brand)', borderRadius: '12px' }}>
          <p className="eyebrow" style={{ color: 'var(--brand)' }}>Identity Verified</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ margin: '5px 0' }}>{result.user.name}</h2>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem', fontWeight: '500' }}>
                {result.user.employeeId} | {result.user.designation}
              </p>
              {result.user.department && (
                <p style={{ margin: '4px 0 0', color: 'var(--brand)', fontSize: '0.8rem', fontWeight: 'bold' }}>
                  {result.user.department} Department
                </p>
              )}
            </div>
            <div style={{ textAlign: 'right', background: 'rgba(255,255,255,0.05)', padding: '10px 20px', borderRadius: '8px' }}>
              <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase' }}>Account Status</p>
              <p style={{ margin: 0, color: '#2ecc71', fontWeight: 'bold' }}>ACTIVE</p>
            </div>
          </div>
        </div>
      )}
      {result && (
        <LedgerPanel
          title={`Employee ledger for ${employeeId.toUpperCase()}`}
          orders={result.history}
          monthlySummary={result.byMonth}
          onRefresh={() => search({ preventDefault: () => { } })}
          user={user}
          showAuditLock={true}
          requireMonth={true}
          allowEdit={true}
        />
      )}
    </section>
  );
}

function ReportsPage() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [report, setReport] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [scrollPos, setScrollPos] = useState(0);
  const [status, setStatus] = useState("");
  const showToast = useToast();

  async function generateReport(e) {
    if (e) e.preventDefault();
    if (!fromDate || !toDate) return setStatus("Please select both dates.");
    setStatus("Generating...");
    try {
      const data = await api.generateReport(fromDate, toDate);
      setReport(data);
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    }
  }

  const handleEditOrder = async (orderId) => {
    if (!orderId) return showToast("Cannot edit: Missing Order ID", "error");
    const qty = window.prompt("Enter new quantity (Enter 0 to cancel):");
    if (qty === null) return;
    
    if (Number(qty) === 0) {
      // Prompt cancellation if they enter 0
      showToast("Use the Remove button to cancel an order.", "info");
      return;
    }
    
    if (isNaN(qty) || Number(qty) < 1) return showToast("Invalid quantity", "error");
    
    try {
      await api.updateOrderQuantity(orderId, qty);
      showToast("Order quantity updated successfully", "success");
      setSelectedRecord(null);
      setTimeout(() => window.scrollTo(0, scrollPos), 0);
      generateReport();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleRemoveOrder = async (tokenNumber) => {
    if (!tokenNumber) return showToast("Cannot remove: Missing Token", "error");
    if (!window.confirm("Are you sure you want to completely cancel and remove this order?")) return;
    
    try {
      await api.cancelOrder({ tokenNumber });
      showToast("Order removed successfully", "success");
      setSelectedRecord(null);
      setTimeout(() => window.scrollTo(0, scrollPos), 0);
      generateReport();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleFromDateChange = (val) => {
    setFromDate(val);
    setReport(null);
    if (toDate && val > toDate) {
      setToDate(val);
    }
  };

  const handleToDateChange = (val) => {
    if (fromDate && val < fromDate) {
      setToDate(fromDate);
    } else {
      setToDate(val);
    }
    setReport(null);
  };

  const handleMonthlyReport = async (e) => {
    const monthVal = e.target.value;
    setSelectedMonth(monthVal);
    setReport(null); // Clear previous report when changing month
    if (!monthVal) return;

    const [year, month] = monthVal.split("-").map(Number);
    const start = `${monthVal}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const end = `${monthVal}-${String(lastDay).padStart(2, '0')}`;

    setFromDate(start);
    setToDate(end);
  };

  async function exportReport() {
    try {
      showToast("Generating HTML Report...", "info");
      const html = await api.exportHrReport(fromDate, toDate);
      const blob = new Blob([html], { type: "text/html;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "hr-segmented-report.html";
      link.click();
      URL.revokeObjectURL(url);
      setStatus("Printable HR report exported successfully.");
      showToast("Printable HR report exported successfully.", "success");
    } catch (error) {
      setStatus(error.message);
      showToast(error.message || "Failed to export report.", "error");
    }
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <p className="eyebrow">Reports Engine</p>
        <h2>Generate period-based segment reports</h2>
      </div>
      <p className="hero-copy">Select a specific month or custom date range to generate an accurate financial report.</p>

      <div style={{ display: 'flex', gap: '40px', alignItems: 'center', marginBottom: '25px', padding: '20px', background: 'var(--surface-soft)', borderRadius: '12px', border: '1px solid var(--line)', backdropFilter: 'blur(8px)' }}>
        <label>
          <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--brand)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Quick Option: Select Month</span>
          <input type="month" value={selectedMonth} onChange={handleMonthlyReport} style={{ padding: '10px', width: '200px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--line)', color: 'white', borderRadius: '4px' }} />
        </label>
        <div style={{ width: '1px', height: '40px', background: 'var(--line)' }}></div>
        <div style={{ fontSize: '0.9rem', color: 'var(--muted)', fontWeight: '500' }}>OR CUSTOM RANGE</div>
      </div>

      <form onSubmit={generateReport} className="inline-form" style={{ marginBottom: '20px' }}>
        <label>
          <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)' }}>From Date</span>
          <input type="date" value={fromDate} onChange={e => handleFromDateChange(e.target.value)} max={toDate || undefined} required />
        </label>
        <label>
          <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)' }}>To Date</span>
          <input type="date" value={toDate} onChange={e => handleToDateChange(e.target.value)} min={fromDate || undefined} required />
        </label>
        <button type="submit" className="primary-button" style={{ alignSelf: 'flex-end' }}>Generate Dashboard</button>
        <button type="button" className="ghost-button" onClick={exportReport} style={{ alignSelf: 'flex-end' }}>Download HTML Report</button>
      </form>

      {status && <p className={status === "Generating..." ? "" : "error-text"}>{status}</p>}

      {report && (
        <div style={{ display: !selectedRecord ? 'block' : 'none', marginTop: '30px' }}>
          <div className="panel-heading" style={{ marginBottom: '15px' }}>
            <p className="eyebrow">Consolidated Summary</p>
            <h3>Financial Overview (Period Totals)</h3>
          </div>

          <div className="table-shell" style={{ marginBottom: '40px' }}>
            {/* ... table content same as before ... */}
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ background: 'var(--brand)', color: 'white' }}>Expense Category</th>
                  <th className="num" style={{ background: 'var(--brand)', color: 'white' }}>Units (Breakdown)</th>
                  <th className="num" style={{ background: 'var(--brand)', color: 'white' }}>Gross Cost</th>
                  <th className="num" style={{ background: 'var(--brand)', color: 'white' }}>Co. Subsidy</th>
                  <th className="num" style={{ background: 'var(--brand)', color: 'white' }}>Emp. Payable</th>
                  <th className="num" style={{ background: 'var(--brand)', color: 'white' }}>Subsidy %</th>
                </tr>
              </thead>
              <tbody>
                {report.data.map(cat => {
                  const coSharePct = ((cat.financials.totalCompanyContribution / cat.financials.totalActualCost) * 100).toFixed(1);
                  const br = cat.mealBreakdown || { breakfast: 0, lunch: 0, snacks: 0 };
                  return (
                    <tr key={cat.categoryKey || cat.label}>
                      <td style={{ fontWeight: '600' }}>{cat.label}</td>
                      <td className="num">
                        <div style={{ fontWeight: 'bold' }}>{cat.totalOrders}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>BF:{br.breakfast} LN:{br.lunch} SN:{br.snacks}</div>
                      </td>
                      <td className="num">Rs. {Number(cat.financials.totalActualCost).toFixed(2)}</td>
                      <td className="num">Rs. {Number(cat.financials.totalCompanyContribution).toFixed(2)}</td>
                      <td className="num">Rs. {Number(cat.financials.totalPayableAmount).toFixed(2)}</td>
                      <td className="num" style={{ color: 'var(--brand)', fontWeight: 'bold' }}>{coSharePct}%</td>
                    </tr>
                  );
                })}
                <tr style={{ background: 'rgba(56, 161, 232, 0.1)', fontWeight: '800' }}>
                  <td>GRAND TOTAL</td>
                  <td className="num">
                    <div style={{ fontSize: '1.1rem' }}>{report.data.reduce((s, c) => s + (c.totalOrders || 0), 0)}</div>
                  </td>
                  <td className="num">Rs. {Number(report.totalOverallCost).toFixed(2)}</td>
                  <td className="num">Rs. {Number(report.data.reduce((s, c) => s + c.financials.totalCompanyContribution, 0)).toFixed(2)}</td>
                  <td className="num">Rs. {Number(report.data.reduce((s, c) => s + c.financials.totalPayableAmount, 0)).toFixed(2)}</td>
                  <td className="num">
                    {((report.data.reduce((s, c) => s + c.financials.totalCompanyContribution, 0) / report.totalOverallCost) * 100).toFixed(1)}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* New Food Wastage Analytics Section */}
          <div style={{ background: 'rgba(231, 76, 60, 0.05)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(231, 76, 60, 0.2)', marginBottom: '40px' }}>
            <div className="panel-heading" style={{ marginBottom: '20px' }}>
              <p className="eyebrow" style={{ color: '#e74c3c' }}>Efficiency & Loss Audit</p>
              <h3 style={{ color: 'white' }}>Food Wastage Analytics</h3>
              <p style={{ color: 'var(--muted)', marginTop: '8px' }}>Tracking meals that were ordered but not collected (Wastage) vs Cancelled vs Served.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '20px', marginBottom: '30px' }}>
              <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                <div style={{ fontSize: '0.75rem', color: '#3b82f6', textTransform: 'uppercase', fontWeight: 'bold' }}>Confirmed Orders</div>
                <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#3b82f6', marginTop: '4px' }}>{report.wastage.confirmedCount}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '4px' }}>Active/Pending for future</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '12px', border: '1px solid var(--line)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 'bold' }}>Cancelled Orders</div>
                <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'white', marginTop: '4px' }}>{report.wastage.cancelledCount}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '4px' }}>Released on time</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '12px', border: '1px solid var(--line)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 'bold' }}>Meals Served</div>
                <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#2ecc71', marginTop: '4px' }}>{report.wastage.servedCount}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '4px' }}>Successfully scanned</div>
              </div>
              <div style={{ background: 'rgba(231, 76, 60, 0.1)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(231, 76, 60, 0.3)' }}>
                <div style={{ fontSize: '0.75rem', color: '#e74c3c', textTransform: 'uppercase', fontWeight: 'bold' }}>Meals Wasted (Not Taken)</div>
                <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#e74c3c', marginTop: '4px' }}>{report.wastage.notTakenCount}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '4px' }}>Prepared but never scanned</div>
              </div>
              <div style={{ background: 'rgba(231, 76, 60, 0.2)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(231, 76, 60, 0.4)' }}>
                <div style={{ fontSize: '0.75rem', color: 'white', textTransform: 'uppercase', fontWeight: 'bold' }}>Wastage Percentage</div>
                <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'white', marginTop: '4px' }}>{report.wastage.wastagePercentage}%</div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)', marginTop: '4px' }}>Loss ratio</div>
              </div>
            </div>

            <div className="table-shell">
              <table className="data-table">
                <thead>
                  <tr style={{ background: 'rgba(231, 76, 60, 0.2)' }}>
                    <th>Category of People</th>
                    <th className="num">Breakfast Wasted</th>
                    <th className="num">Lunch Wasted</th>
                    <th className="num">Snacks Wasted</th>
                    <th className="num" style={{ background: '#e74c3c', color: 'white' }}>Total Wasted Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(report.wastage.byCategory).map(([category, stats]) => (
                    <tr key={category}>
                      <td style={{ fontWeight: 'bold' }}>{category}</td>
                      <td className="num">{stats.breakfast}</td>
                      <td className="num">{stats.lunch}</td>
                      <td className="num">{stats.snacks}</td>
                      <td className="num" style={{ fontWeight: '800', color: '#e74c3c' }}>{stats.total}</td>
                    </tr>
                  ))}
                  {Object.keys(report.wastage.byCategory).length === 0 && (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: 'var(--muted)' }}>No food wastage recorded for this period.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ marginTop: '20px', borderTop: '1px solid var(--line)', paddingTop: '20px' }}>
            <h3>Detailed Breakdown By Category</h3>
          </div>

          {report.data.map(cat => {
            const br = cat.mealBreakdown || { breakfast: 0, lunch: 0, snacks: 0 };
            return (
              <div key={cat.categoryKey || cat.label} style={{ marginTop: '30px', padding: '16px', background: 'var(--surface)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <h4>{cat.label} <span style={{ fontWeight: 'normal', fontSize: '0.9rem', color: 'var(--muted)' }}>({cat.totalOrders} total: BF:{br.breakfast} LN:{br.lunch} SN:{br.snacks})</span></h4>

                <div style={{ display: 'flex', gap: '20px', marginBottom: '16px', fontSize: '0.9rem', flexWrap: 'wrap' }}>
                  <p><strong>Actual Cost:</strong> Rs. {Number(cat.financials.totalActualCost || 0).toFixed(2)}</p>
                  <p><strong>Offline Cost:</strong> <span style={{color: 'var(--secondary)'}}>Rs. {Number(cat.financials.offlineCost || 0).toFixed(2)}</span></p>
                  <p><strong>Online Cost:</strong> <span style={{color: 'var(--primary)'}}>Rs. {Number(cat.financials.onlineCost || 0).toFixed(2)}</span></p>
                  <p><strong>Company Contribution:</strong> Rs. {Number(cat.financials.totalCompanyContribution || 0).toFixed(2)}</p>
                  <p><strong>Payable (Net):</strong> Rs. {Number(cat.financials.totalPayableAmount || 0).toFixed(2)}</p>
                </div>

                {cat.employees && cat.employees.length > 0 && (
                  <div className="table-shell">
                    <table>
                      <thead>
                        <tr>
                          <th>Employee ID</th>
                          <th>Name</th>
                          <th>Designation</th>
                          <th>Offline Meals</th>
                          <th>Offline Cost</th>
                          <th>Online Meals</th>
                          <th>Online Cost</th>
                          <th>Total Orders</th>
                          <th>Total Cost</th>
                          <th>Co. Contribution</th>
                          <th>Payable</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cat.employees.map(emp => (
                          <tr 
                            key={emp.id}
                            onClick={() => {
                              setScrollPos(window.scrollY);
                              setSelectedRecord(emp);
                              window.scrollTo(0, 0);
                            }}
                            style={{ cursor: 'pointer', transition: 'background 0.2s' }}
                            onMouseOver={e => e.currentTarget.style.background = 'rgba(56, 161, 232, 0.05)'}
                            onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                          >
                            <td>{emp.id}</td>
                            <td>{emp.name}</td>
                            <td>{emp.designation}</td>
                            <td className="num" style={{ whiteSpace: 'nowrap' }}>
                              {emp.offlineOrders || 0}
                              <br/><small style={{ color: 'var(--muted)', fontSize: '10px' }}>(BF:{emp.offlineBreakdown?.bf || 0} LN:{emp.offlineBreakdown?.ln || 0} SN:{emp.offlineBreakdown?.sn || 0})</small>
                            </td>
                            <td className="num">Rs. {Number(emp.offlineCost || 0).toFixed(2)}</td>
                            <td className="num" style={{ whiteSpace: 'nowrap' }}>
                              {emp.onlineOrders || 0}
                              <br/><small style={{ color: 'var(--muted)', fontSize: '10px' }}>(BF:{emp.onlineBreakdown?.bf || 0} LN:{emp.onlineBreakdown?.ln || 0} SN:{emp.onlineBreakdown?.sn || 0})</small>
                            </td>
                            <td className="num">Rs. {Number(emp.onlineCost || 0).toFixed(2)}</td>
                            <td className="num" style={{ fontWeight: 'bold' }}>{emp.totalOrders || 0}</td>
                            <td className="num">Rs. {Number(emp.totalActualCost || 0).toFixed(2)}</td>
                            <td className="num">Rs. {Number(emp.totalCompanyContribution || 0).toFixed(2)}</td>
                            <td className="num" style={{ color: 'var(--brand)', fontWeight: 'bold' }}>Rs. {Number(emp.totalPayableAmount || 0).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {cat.entries && cat.entries.length > 0 && (
                  <div className="table-shell">
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Name</th>
                          <th>Designation</th>
                          <th>Meal</th>
                          <th>Qty</th>
                          <th>Price</th>
                          <th>Total</th>
                          <th>Approved By</th>
                          <th>Method</th>
                          <th>Remarks</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cat.entries.map((entry, idx) => (
                          <tr key={idx}>
                            <td>{entry.date}</td>
                            <td>{entry.name}</td>
                            <td style={{ fontSize: '0.85rem', color: 'var(--brand)', fontWeight: '500' }}>{entry.designation}</td>
                            <td>{entry.meal}</td>
                            <td>{entry.qty}</td>
                            <td>Rs. {entry.price}</td>
                            <td>Rs. {entry.total}</td>
                            <td style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--brand)' }}>{entry.approvedBy}</td>
                            <td style={{ textTransform: 'capitalize', fontSize: '0.85rem' }}>{entry.method?.replace(/_/g, ' ') || 'N/A'}</td>
                            <td style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{entry.note}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ marginTop: '40px', padding: '20px', borderTop: '1px solid var(--line)', textAlign: 'center' }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
              Detailed audit summary for the period: <strong>{fromDate}</strong> to <strong>{toDate}</strong>
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '5px' }}>
              Generated on {new Date().toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}
            </p>
          </div>
        </div>
      )}

      {selectedRecord && (
        <div style={{ marginTop: '30px', animation: 'fadeIn 0.2s ease-in-out' }}>
          <button className="primary-button" onClick={() => {
            setSelectedRecord(null);
            setTimeout(() => window.scrollTo(0, scrollPos), 0);
          }} style={{ marginBottom: '20px', padding: '10px 20px', fontSize: '1rem', display: 'inline-flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)' }}>
            <span style={{ fontSize: '1.2rem' }}>←</span> Back to Main Report
          </button>
          <div style={{ background: 'var(--surface)', padding: '30px', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <p className="eyebrow">Drill-Down Details</p>
            <h2 style={{ margin: '5px 0' }}>{selectedRecord.name} <span style={{ fontSize: '1rem', color: 'var(--muted)', fontWeight: 'normal' }}>[{selectedRecord.id}]</span></h2>
            <p style={{ margin: '0 0 20px 0', color: 'var(--brand)', fontWeight: '500', fontSize: '0.9rem' }}>{selectedRecord.designation}</p>
            
            <div className="overview-grid hr-search-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: '20px' }}>
              <article className="metric-card">
                <p>Gross Cost</p>
                <strong>Rs. {Number(selectedRecord.totalActualCost).toFixed(2)}</strong>
              </article>
              <article className="metric-card">
                <p>Offline Cost</p>
                <strong style={{ color: 'var(--secondary)' }}>Rs. {Number(selectedRecord.offlineCost).toFixed(2)}</strong>
              </article>
              <article className="metric-card">
                <p>Online Cost</p>
                <strong style={{ color: 'var(--primary)' }}>Rs. {Number(selectedRecord.onlineCost).toFixed(2)}</strong>
              </article>
              <article className="metric-card">
                <p>Co. Subsidy</p>
                <strong style={{ color: '#8b5cf6' }}>Rs. {Number(selectedRecord.totalCompanyContribution).toFixed(2)}</strong>
              </article>
              <article className="metric-card">
                <p>Payable</p>
                <strong>Rs. {Number(selectedRecord.totalPayableAmount).toFixed(2)}</strong>
              </article>
            </div>

            <h4 style={{ margin: '0 0 15px 0' }}>Detailed Order Log</h4>
            <div className="table-shell">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Meal</th>
                    <th className="num">Qty</th>
                    <th>Source</th>
                    <th className="num">Gross Cost</th>
                    <th className="num">Co. Subsidy</th>
                    <th className="num">Payable</th>
                    <th>Token Number</th>
                    <th>Notes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedRecord.orders || []).map((ord, idx) => (
                    <tr key={idx}>
                      <td>{ord.date}</td>
                      <td>{ord.mealLabel}</td>
                      <td className="num">{ord.quantity}</td>
                      <td style={{ textTransform: 'capitalize', color: ord.source === 'EXCEL' ? 'var(--secondary)' : 'var(--primary)', fontWeight: 'bold' }}>{ord.source === 'EXCEL' ? 'Offline' : 'Online'}</td>
                      <td className="num">Rs. {Number(ord.originalPrice).toFixed(2)}</td>
                      <td className="num">Rs. {Number(ord.companyContribution).toFixed(2)}</td>
                      <td className="num" style={{ color: 'var(--brand)', fontWeight: 'bold' }}>Rs. {Number(ord.payableAmount).toFixed(2)}</td>
                      <td className="mono" style={{ fontSize: '0.8rem' }}>{ord.tokenNumber}</td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--muted)', maxWidth: '200px' }}>{ord.reason || '-'}</td>
                      <td>
                        {ord.status !== 'cancelled' && (
                          <div style={{ display: 'flex', gap: '5px' }}>
                            <button onClick={() => handleEditOrder(ord.id)} style={{ background: 'var(--surface-soft)', border: '1px solid var(--border)', cursor: 'pointer', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--text)' }}>Edit Qty</button>
                            <button onClick={() => handleRemoveOrder(ord.tokenNumber)} style={{ background: 'rgba(231, 76, 60, 0.1)', border: '1px solid rgba(231, 76, 60, 0.3)', cursor: 'pointer', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', color: '#e74c3c' }}>Remove</button>
                          </div>
                        )}
                        {ord.status === 'cancelled' && <span style={{ color: '#e74c3c', fontWeight: 'bold', fontSize: '0.75rem' }}>Cancelled</span>}
                      </td>
                    </tr>
                  ))}
                  {(!selectedRecord.orders || selectedRecord.orders.length === 0) && (
                    <tr>
                      <td colSpan="10" style={{ textAlign: 'center', padding: '30px', color: 'var(--muted)' }}>No detailed individual orders found for this record.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function FeedbackReportsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [monthFilter, setMonthFilter] = useState(""); // yyyy-mm
  const [dateFilter, setDateFilter] = useState(""); // yyyy-mm-dd
  const [mealFilter, setMealFilter] = useState(""); // breakfast, lunch, snacks

  useEffect(() => {
    api.getReviews().then(res => {
      setReviews(res);
      setLoading(false);
    });
  }, []);

  // Extract available months and dates
  const availableMonths = [...new Set(reviews.map(r => r.createdAt.split("T")[0].substring(0, 7)))].sort().reverse();
  const availableDates = [...new Set(
    reviews
      .filter(r => !monthFilter || r.createdAt.split("T")[0].startsWith(monthFilter))
      .map(r => r.createdAt.split("T")[0])
  )].sort().reverse();

  const filtered = reviews.filter(r => {
    const rDate = r.createdAt.split("T")[0];
    const rMonth = rDate.substring(0, 7);
    const rMeal = (r.order?.mealType || "").toLowerCase();

    if (dateFilter && rDate !== dateFilter) return false;
    if (monthFilter && rMonth !== monthFilter) return false;
    if (mealFilter && rMeal !== mealFilter) return false;
    return true;
  });

  return (
    <section className="panel">
      <div className="panel-heading">
        <p className="eyebrow">User Sentiments</p>
        <h2>Canteen Feedback & Concern Reports</h2>
      </div>

      <div className="inline-form" style={{ marginBottom: '24px', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        <label>
          <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '4px' }}>Available Months</span>
          <select value={monthFilter} onChange={e => { setMonthFilter(e.target.value); setDateFilter(""); }} style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border)', background: 'var(--surface)', minWidth: '120px' }}>
            <option value="">All Months</option>
            {availableMonths.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>

        <label>
          <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '4px' }}>Available Dates</span>
          <select value={dateFilter} onChange={e => { setDateFilter(e.target.value); setMonthFilter(e.target.value.substring(0, 7)); }} style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border)', background: 'var(--surface)', minWidth: '120px' }}>
            <option value="">All Dates</option>
            {availableDates.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>

        <label>
          <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '4px' }}>Meal Category</span>
          <select value={mealFilter} onChange={e => setMealFilter(e.target.value)} style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border)', background: 'var(--surface)' }}>
            <option value="">All Meals</option>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="snacks">Snacks</option>
          </select>
        </label>

        {(monthFilter || dateFilter || mealFilter) && (
          <button className="ghost-button" onClick={() => { setMonthFilter(""); setDateFilter(""); setMealFilter(""); }} style={{ alignSelf: 'flex-end' }}>Clear Filters</button>
        )}
      </div>

      {loading ? <p>Loading feedback...</p> :
        (!monthFilter && !dateFilter) ? (
          <div style={{ textAlign: 'center', padding: '40px', background: 'var(--surface)', borderRadius: '12px', border: '1px dashed var(--border)', color: 'var(--muted)' }}>
            <p>Please select a Month or Date filter to view feedback reports.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
            {filtered.length === 0 ? (
              <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--muted)' }}>No feedback found for the selected filters.</p>
            ) : filtered.map(review => (
              <div key={review.id} style={{ padding: '20px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div>
                    <h4 style={{ margin: 0 }}>{review.reviewer?.name || "Unknown User"}</h4>
                    <small style={{ color: 'var(--muted)' }}>ID: {review.reviewer?.employeeId || review.createdBy}</small>
                  </div>
                  <div style={{ color: '#ffc107', fontWeight: 'bold', fontSize: '1.1rem' }}>
                    {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                  </div>
                </div>
                <p style={{ margin: '0 0 12px 0', fontSize: '0.95rem', fontStyle: 'italic' }}>"{review.comment}"</p>

                <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
                  {review.hrResponse ? (
                    <div style={{ background: 'rgba(56, 161, 232, 0.05)', padding: '10px', borderRadius: '6px', borderLeft: '3px solid var(--brand)' }}>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--brand)', fontWeight: 'bold', textTransform: 'uppercase' }}>HR Response</p>
                      <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem' }}>{review.hrResponse}</p>
                      {review.hrRespondedAt && <p style={{ margin: '4px 0 0 0', fontSize: '0.65rem', color: 'var(--muted)', textAlign: 'right' }}>Sent: {new Date(review.hrRespondedAt).toLocaleDateString()}</p>}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="Type response..."
                        id={`res-${review.id}`}
                        style={{ flex: 1, padding: '6px 10px', fontSize: '0.85rem', background: 'var(--bg-deep)', border: '1px solid var(--line)', borderRadius: '4px', color: 'white' }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const val = e.target.value;
                            if (!val) return;
                            api.respondToReview(review.id, { response: val }).then(() => {
                              e.target.value = "";
                              api.getReviews().then(setReviews);
                            });
                          }
                        }}
                      />
                      <button
                        onClick={() => {
                          const input = document.getElementById(`res-${review.id}`);
                          const val = input.value;
                          if (!val) return;
                          api.respondToReview(review.id, { response: val }).then(() => {
                            input.value = "";
                            api.getReviews().then(setReviews);
                          });
                        }}
                        style={{ padding: '6px 12px', fontSize: '0.8rem', background: 'var(--brand)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        Send
                      </button>
                    </div>
                  )}
                </div>

                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '12px' }}>
                  <strong>{review.order?.mealLabel || "Unknown Meal"}</strong> • Submitted: {new Date(review.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
            {filtered.length === 0 && <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--muted)' }}>No feedback found for the selected period.</p>}
          </div>
        )}
    </section>
  );
}



function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("");
  const showToast = useToast();
  const [formData, setFormData] = useState({
    name: "",
    role: "employee",
    employeeCategory: "Officer",
    designation: "",
    employeeId: "",
    visitorId: "",
    phone: "",
    department: ""
  });
  const [status, setStatus] = useState("");

  const refreshUsers = async () => {
    try {
      const data = await api.getUsers();
      setUsers(data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUsers();
  }, []);

  const counts = React.useMemo(() => {
    const activeUsers = users.filter(u => !u.deletedAt);
    return {
      All: activeUsers.length,
      Officer: activeUsers.filter(u => u.employeeCategory === 'Officer').length,
      'Non-Officer': activeUsers.filter(u => u.employeeCategory === 'Non-Officer').length,
      Vendor: activeUsers.filter(u => u.employeeCategory === 'Vendor Employee').length,
      Visitor: activeUsers.filter(u => u.role === 'visitor').length,
      Deactivated: users.filter(u => u.deletedAt).length
    };
  }, [users]);

  const filteredUsers = React.useMemo(() => {
    if (!selectedCategory) return [];
    if (selectedCategory === "All") return users.filter(u => !u.deletedAt);
    if (selectedCategory === "Deactivated") return users.filter(u => u.deletedAt);
    if (selectedCategory === "Visitor") return users.filter(u => u.role === 'visitor' && !u.deletedAt);
    return users.filter(u => u.employeeCategory === (selectedCategory === 'Vendor' ? 'Vendor Employee' : selectedCategory) && !u.deletedAt);
  }, [users, selectedCategory]);

  const handleAddUser = async (e) => {
    e.preventDefault();
    setStatus("Adding...");
    try {
      await api.addUser(formData);
      showToast("Identity registered successfully!", "success");
      setStatus("");
      setFormData({
        name: "",
        role: "employee",
        employeeCategory: "Officer",
        designation: "",
        employeeId: "",
        visitorId: "",
        phone: "",
        department: ""
      });
      refreshUsers();
    } catch (error) {
      showToast(error.message, "error");
      setStatus("");
    }
  };

  const handleRemoveUser = async (id) => {
    if (!window.confirm("Are you sure you want to remove this user? This will record the removal date.")) return;
    try {
      await api.removeUser(id);
      showToast("Identity deactivated and removed from active roster.", "success");
      refreshUsers();
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading identities...</div>;

  return (
    <div className="hp-page-content">
      <div className="panel" style={{ padding: '24px', marginBottom: '30px' }}>
        <div className="panel-heading">
          <p className="eyebrow">Administration</p>
          <h2>Identity & Access Management</h2>
          <p style={{ color: 'var(--muted)', marginTop: '8px' }}>Add or remove employees and visitors. System tracks registration and removal dates for audit compliance.</p>
        </div>

        {/* Bifurcation Chips */}
        <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', flexWrap: 'wrap' }}>
          {Object.entries(counts).map(([cat, count]) => (
            <div
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '12px 20px',
                background: selectedCategory === cat ? 'var(--brand)' : 'rgba(255,255,255,0.03)',
                borderRadius: '12px',
                border: '1px solid',
                borderColor: selectedCategory === cat ? 'var(--brand)' : 'var(--line)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                minWidth: '120px'
              }}
              onMouseOver={e => { if (selectedCategory !== cat) e.currentTarget.style.background = 'rgba(255,255,255,0.06)' }}
              onMouseOut={e => { if (selectedCategory !== cat) e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
            >
              <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: selectedCategory === cat ? 'white' : 'var(--muted)', textTransform: 'uppercase' }}>{cat}</span>
              <span style={{ fontSize: '1.4rem', fontWeight: '800', color: 'white', marginTop: '4px' }}>{count}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '40px', marginTop: '20px' }}>
          {/* Add User Form */}
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '24px', borderRadius: '16px', border: '1px solid var(--line)', height: 'fit-content' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', color: 'var(--brand)' }}>Add New Identity</h3>
            <form onSubmit={handleAddUser} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Identity Type</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="button" onClick={() => setFormData({ ...formData, role: 'employee' })} style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid var(--line)', background: formData.role === 'employee' ? 'var(--brand)' : 'transparent', color: 'white', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold' }}>Employee</button>
                  <button type="button" onClick={() => setFormData({ ...formData, role: 'visitor' })} style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid var(--line)', background: formData.role === 'visitor' ? 'var(--brand)' : 'transparent', color: 'white', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold' }}>Visitor</button>
                </div>
              </div>

              <div className="form-group">
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Full Name</label>
                <input style={{ width: '100%', padding: '10px', background: 'var(--bg-deep)', border: '1px solid var(--line)', borderRadius: '6px', color: 'white' }} type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Enter name" required />
              </div>

              {formData.role === 'employee' ? (
                <>
                  <div className="form-group">
                    <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Employee ID</label>
                    <input style={{ width: '100%', padding: '10px', background: 'var(--bg-deep)', border: '1px solid var(--line)', borderRadius: '6px', color: 'white' }} type="text" value={formData.employeeId} onChange={e => setFormData({ ...formData, employeeId: e.target.value.toUpperCase() })} placeholder="e.g. TSC1001" required />
                  </div>
                  <div className="form-group">
                    <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Category</label>
                    <select style={{ width: '100%', padding: '10px', background: 'var(--bg-deep)', border: '1px solid var(--line)', borderRadius: '6px', color: 'white' }} value={formData.employeeCategory} onChange={e => setFormData({ ...formData, employeeCategory: e.target.value })}>
                      <option value="Officer">Officer</option>
                      <option value="Non-Officer">Non-Officer</option>
                      <option value="Vendor Employee">Vendor Employee</option>
                    </select>
                  </div>
                </>
              ) : (
                <div className="form-group">
                  <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Visitor ID</label>
                  <input style={{ width: '100%', padding: '10px', background: 'var(--bg-deep)', border: '1px solid var(--line)', borderRadius: '6px', color: 'white' }} type="text" value={formData.visitorId} onChange={e => setFormData({ ...formData, visitorId: e.target.value.toUpperCase() })} placeholder="e.g. V-2024-001" required />
                </div>
              )}

              <div className="form-group">
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Designation</label>
                <input style={{ width: '100%', padding: '10px', background: 'var(--bg-deep)', border: '1px solid var(--line)', borderRadius: '6px', color: 'white' }} type="text" value={formData.designation} onChange={e => setFormData({ ...formData, designation: e.target.value })} placeholder="Position / Purpose" />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Phone Number</label>
                <input style={{ width: '100%', padding: '10px', background: 'var(--bg-deep)', border: '1px solid var(--line)', borderRadius: '6px', color: 'white' }} type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="10-digit number" required />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Department</label>
                <input style={{ width: '100%', padding: '10px', background: 'var(--bg-deep)', border: '1px solid var(--line)', borderRadius: '6px', color: 'white' }} type="text" value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} placeholder="Optional" />
              </div>

              <button type="submit" className="primary-button" style={{ marginTop: '10px', width: '100%', padding: '12px' }}>Create Identity</button>
              {status === "Adding..." && <p style={{ fontSize: '0.85rem', textAlign: 'center', padding: '10px', color: 'var(--brand)' }}>{status}</p>}
            </form>
          </div>

          {/* User List */}
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '24px', borderRadius: '16px', border: '1px solid var(--line)' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem' }}>{selectedCategory} Identities ({filteredUsers.length})</h3>
            <div className="table-shell" style={{ maxHeight: '650px', overflowY: 'auto' }}>
              <table style={{ borderCollapse: 'separate', borderSpacing: '0 8px' }}>
                <thead>
                  <tr style={{ background: 'transparent' }}>
                    <th style={{ border: 'none', color: 'var(--muted)' }}>IDENTITY</th>
                    <th style={{ border: 'none', color: 'var(--muted)' }}>DESIGNATION</th>
                    <th style={{ border: 'none', color: 'var(--muted)' }}>DATES (IN/OUT)</th>
                    <th style={{ border: 'none', textAlign: 'right', color: 'var(--muted)' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id} style={{ background: u.deletedAt ? 'rgba(245, 101, 101, 0.05)' : 'rgba(255,255,255,0.03)', transition: 'all 0.2s ease' }}>
                      <td style={{ border: 'none', borderRadius: '8px 0 0 8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '40px', height: '40px', background: u.role === 'employee' ? 'var(--brand)' : '#805ad5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.2rem', color: 'white' }}>
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 'bold', color: u.deletedAt ? 'var(--muted)' : 'white' }}>{u.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--brand)', fontWeight: 'bold' }}>{u.employeeId || u.visitorId} • {u.role.toUpperCase()}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ border: 'none' }}>
                        <div style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{u.designation || 'N/A'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>{u.department}</div>
                      </td>
                      <td style={{ border: 'none' }}>
                        <div style={{ fontSize: '0.8rem' }}><span style={{ color: '#48bb78' }}>Registered:</span> {new Date(u.createdAt).toLocaleDateString()}</div>
                        {u.deletedAt && (
                          <div style={{ fontSize: '0.8rem', marginTop: '4px' }}><span style={{ color: '#f56565' }}>Removed:</span> {new Date(u.deletedAt).toLocaleDateString()}</div>
                        )}
                      </td>
                      <td style={{ border: 'none', borderRadius: '0 8px 8px 0', textAlign: 'right' }}>
                        {!u.deletedAt ? (
                          <button
                            onClick={() => handleRemoveUser(u.id)}
                            style={{ padding: '6px 12px', background: 'transparent', color: '#f56565', border: '1px solid rgba(245, 101, 101, 0.3)', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 'bold' }}
                            onMouseOver={e => e.target.style.background = 'rgba(245, 101, 101, 0.1)'}
                            onMouseOut={e => e.target.style.background = 'transparent'}
                          >
                            REMOVE
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.7rem', color: '#f56565', fontWeight: 'bold', background: 'rgba(245, 101, 101, 0.1)', padding: '4px 8px', borderRadius: '4px' }}>DEACTIVATED</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: 'var(--muted)' }}>
                        {!selectedCategory ? "Please select a category above to view identities." : "No identities found in this category."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HrPortal({ user, orders, workingDates, dashboard, onRefresh, onLogout }) {
  const [portalMode, setPortalMode] = useState(() => localStorage.getItem("hr_portal_mode") || "admin");
  const [summary, setSummary] = useState({
    payablesByEmployee: [],
    totalCompanyPayable: 0,
    totalPendingPayable: 0,
    visitorRevenue: 0,
    orderVolume: 0,
    orderAnalytics: [],
    chartData: { trendData: [], mealTypeStats: [], dayOfWeekStats: [], roleStats: [], dayMealBreakdown: {} }
  });
  const [allTimeSummary, setAllTimeSummary] = useState(null);
  const [selfSummary, setSelfSummary] = useState({ history: orders, byMonth: [] });
  const [globalMonth, setGlobalMonth] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const activePage = location.pathname.split("/").filter(Boolean).pop() || "dashboard";

  async function refreshHrData() {
    const [nextSummary, nextSelf, nextAllTime] = await Promise.all([
      api.getHrSummary(globalMonth),
      api.getEmployeeSummary(user.employeeId),
      !allTimeSummary ? api.getHrSummary("") : Promise.resolve(allTimeSummary)
    ]);
    setSummary(nextSummary);
    setSelfSummary(nextSelf);
    if (!allTimeSummary) setAllTimeSummary(nextAllTime);
  }

  useEffect(() => {
    refreshHrData();
  }, [user.employeeId, orders.length, globalMonth]);

  async function handleOrdersCreated() {
    await onRefresh();
    await refreshHrData();
  }

  const navItems = [
    { to: "dashboard", label: "Dashboard" },
    { to: "visual-analytics", label: "Visual Analytics" },
    { to: "employee-search", label: "Employee Search" },
    { to: "bulk-booking", label: "Bulk Booking" },
    { to: "pricing-matrix", label: "Pricing Matrix" },
    { to: "weekly-menu", label: "Weekly Menu" },
    { to: "service-timings", label: "Service Timings" },
    { to: "special-order", label: "Special Orders" },
    { to: "visitor-payments", label: "Visitor Payments" },


    { to: "user-management", label: "User Management" },
    { to: "offline-upload", label: "Offline Uploads" },
    { to: "feedback-reports", label: "Feedback Reports" },
    { to: "payment-settlement", label: "Payment Settlement" },
    { to: "reports", label: "Reports" }
  ];

  function handleNavChange(e) {
    navigate(`/portal/${e.target.value}`);
  }

  return (
    <div className="hp-shell">
      <header className="hp-topbar">
        <span className="hp-brand-name">SteelPlate HR</span>
        <select
          className="hp-nav-select"
          value={activePage}
          onChange={handleNavChange}
        >
          {navItems.map((p) => (
            <option key={p.to} value={p.to}>{p.label}</option>
          ))}
        </select>
        <div className="hp-user-strip">
          <div className="mode-toggle-group" style={{ display: 'flex', background: 'var(--bg-deep)', borderRadius: '20px', padding: '2px', border: '1px solid var(--line)', marginRight: '20px' }}>
            <button
              onClick={() => { setPortalMode('self'); localStorage.setItem("hr_portal_mode", "self"); }}
              style={{
                padding: '6px 14px',
                borderRadius: '18px',
                border: 'none',
                background: portalMode === 'self' ? 'var(--brand)' : 'transparent',
                color: portalMode === 'self' ? 'white' : 'var(--muted)',
                fontSize: '0.75rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >SELF</button>
            <button
              onClick={() => { setPortalMode('admin'); localStorage.setItem("hr_portal_mode", "admin"); }}
              style={{
                padding: '6px 14px',
                borderRadius: '18px',
                border: 'none',
                background: portalMode === 'admin' ? 'var(--brand)' : 'transparent',
                color: portalMode === 'admin' ? 'white' : 'var(--muted)',
                fontSize: '0.75rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >ADMIN</button>
          </div>
          <span className="hp-user-name" style={{ color: 'var(--brand)', fontWeight: 'bold' }}>
            {user.name} <small style={{ color: 'var(--muted)', fontWeight: 'normal', marginLeft: '5px' }}>[{user.employeeId}]</small>
          </span>
          <button type="button" className="ghost-button" onClick={onLogout}>Logout</button>
        </div>
      </header>

      <main className="hp-page-area">
        {portalMode === 'self' ? (
          <EmployeePortal
            user={user}
            orders={orders}
            workingDates={workingDates}
            dashboard={dashboard}
            onRefresh={onRefresh}
            onLogout={onLogout}
            portalMode={portalMode}
            setPortalMode={setPortalMode}
          />
        ) : (
          <div className="hp-page">
            <h2 className="hp-page-title">{navItems.find((p) => p.to === activePage)?.label || "Dashboard"}</h2>
            <div className="hp-page-body">
              <Routes>
                <Route index element={<><OverviewCards dashboard={dashboard} /><HrDashboard summary={summary} user={user} globalMonth={globalMonth} setGlobalMonth={setGlobalMonth} /></>} />
                <Route path="dashboard" element={<><OverviewCards dashboard={dashboard} /><HrDashboard summary={summary} user={user} globalMonth={globalMonth} setGlobalMonth={setGlobalMonth} /></>} />
                <Route path="visual-analytics" element={<VisualAnalyticsPage chartData={allTimeSummary?.chartData} />} />
                <Route path="self-orders" element={<BookingPanel user={user} workingDates={workingDates} onOrdersCreated={handleOrdersCreated} />} />
                <Route path="self-history" element={<HistoryPanel title="HR self order history" orders={selfSummary.history} showExpense onRefresh={handleOrdersCreated} />} />
                <Route path="self-ledger" element={<LedgerPanel title="HR self expense ledger" orders={selfSummary.history} monthlySummary={selfSummary.byMonth} onRefresh={handleOrdersCreated} user={user} showAuditLock={true} />} />
                <Route path="employee-search" element={<EmployeeSearchPage user={user} />} />
                <Route path="bulk-booking" element={<BulkOrderPanel onCreated={handleOrdersCreated} />} />
                <Route path="pricing-matrix" element={<SettingsEditor dashboard={dashboard} canEditPricing mode="pricing" />} />
                <Route path="weekly-menu" element={<SettingsEditor dashboard={dashboard} mode="menu" />} />
                <Route path="service-timings" element={<SettingsEditor dashboard={dashboard} mode="timings" />} />
                <Route path="special-order" element={<SpecialOrderPanel onCreated={handleOrdersCreated} />} />
                <Route path="visitor-payments" element={<VisitorPaymentsMasterPage orders={summary.visitorOrders} />} />


                <Route path="user-management" element={<UserManagementPage />} />
                <Route path="offline-upload" element={<OfflineUploadPanel onUploadSuccess={handleOrdersCreated} />} />
                <Route path="feedback-reports" element={<FeedbackReportsPage />} />
                <Route path="payment-settlement" element={<BulkPaymentSettlement />} />
                <Route path="reports" element={<ReportsPage summary={summary} />} />
                <Route path="*" element={<Navigate to="." replace />} />
              </Routes>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
