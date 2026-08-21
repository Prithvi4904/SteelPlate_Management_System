import React, { useMemo, useState } from "react";
import { api } from "../config/api";

function currency(amount) {
  return `Rs. ${Number(amount || 0).toFixed(2)}`;
}

export function LedgerPanel({ title, orders, monthlySummary = [], onRefresh = null, user = null, showAuditLock = false, requireMonth = false, showAuth = false, allowEdit = false }) {
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editQty, setEditQty] = useState("");
  const [filterMode, setFilterMode] = useState("all");

  const handleCancel = async (tokenNumber) => {
    if (!window.confirm(`Are you sure you want to cancel order ${tokenNumber}?`)) return;
    try {
      await api.cancelOrder({ tokenNumber });
      alert("Order cancelled successfully.");
      if (onRefresh) onRefresh();
    } catch (err) {
      alert(err.message || "Failed to cancel order.");
    }
  };

  const handleUpdateQty = async (orderId) => {
    try {
      await api.updateOrderQuantity(orderId, editQty);
      setEditingId(null);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert(err.message || "Failed to update quantity.");
    }
  };

  const availableYears = useMemo(() => {
    if (monthlySummary.length > 0) {
      const years = monthlySummary.map(m => m.month.split("-")[0]);
      return [...new Set(years)].sort((a, b) => b.localeCompare(a));
    }
    const years = orders.map(o => (o.billingMonth || o.date).split("-")[0]);
    return [...new Set(years)].sort((a, b) => b.localeCompare(a));
  }, [monthlySummary, orders]);

  const filteredMonths = useMemo(() => {
    if (monthlySummary.length > 0) {
      if (!selectedYear) return monthlySummary;
      return monthlySummary.filter(m => m.month.startsWith(selectedYear));
    }
    const months = orders.map(o => o.billingMonth || o.date.slice(0, 7));
    const unique = [...new Set(months)].sort((a, b) => b.localeCompare(a));
    const list = unique.map(m => ({ month: m }));
    if (!selectedYear) return list;
    return list.filter(m => m.month.startsWith(selectedYear));
  }, [monthlySummary, orders, selectedYear]);

  const availableDates = useMemo(() => {
    if (requireMonth && !selectedMonth && !selectedYear) return [];
    let result = orders;
    if (selectedMonth) {
      result = result.filter((order) => (order.billingMonth || order.date.slice(0, 7)) === selectedMonth);
    } else if (selectedYear) {
      result = result.filter((order) => (order.billingMonth || order.date.slice(0, 4)) === selectedYear);
    }
    return [...new Set(result.map((o) => o.date))].sort((a, b) => b.localeCompare(a));
  }, [orders, selectedMonth, selectedYear, requireMonth]);

  const baseOrders = useMemo(() => {
    if (requireMonth && !selectedMonth && !selectedYear) return [];
    let result = orders;
    if (selectedMonth) {
      result = result.filter((order) => (order.billingMonth || order.date.slice(0, 7)) === selectedMonth);
    } else if (selectedYear) {
      result = result.filter((order) => (order.billingMonth || order.date.slice(0, 4)) === selectedYear);
    }
    if (selectedDate) {
      result = result.filter((order) => order.date === selectedDate);
    }
    return result;
  }, [orders, selectedMonth, selectedYear, selectedDate, requireMonth]);

  const filteredOrders = useMemo(() => {
    if (filterMode === 'offline') return baseOrders.filter(o => o.source === 'EXCEL');
    if (filterMode === 'online') return baseOrders.filter(o => o.source !== 'EXCEL');
    return baseOrders;
  }, [baseOrders, filterMode]);

  const breakdown = useMemo(() => {
    const counts = { breakfast: 0, lunch: 0, snacks: 0, cancelled: 0, not_taken: 0, total_meals: 0 };
    filteredOrders.forEach(o => {
      const qty = o.quantity || 1;
      if (o.status === 'cancelled') {
        counts.cancelled += qty;
      } else {
        if (o.status === 'not_taken') {
          counts.not_taken += qty;
        }
        counts[o.mealType] = (counts[o.mealType] || 0) + qty;
        counts.total_meals += qty;
      }
    });
    return counts;
  }, [filteredOrders]);

  const dynamicSummary = useMemo(() => {
    if (filteredOrders.length === 0) return null;
    let originalCost = 0, companyContribution = 0, payableAmount = 0, pendingAmount = 0;
    let futureCost = 0, futureCount = 0;
    let futureBreakdown = {};
    const today = new Date().toISOString().split('T')[0];

    filteredOrders.forEach(o => {
      if (o.status !== 'cancelled') {
        originalCost += parseFloat(o.originalPrice || o.totalAmount || 0);
        companyContribution += parseFloat(o.companyContribution || 0);
        const payable = parseFloat(o.payableAmount !== undefined && o.payableAmount !== null ? o.payableAmount : (o.totalAmount || 0));
        payableAmount += payable;
        pendingAmount += parseFloat(o.pendingAmount || 0);

        if (o.date > today) {
          futureCost += payable;
          const qty = parseInt(o.quantity || 1, 10);
          futureCount += qty;
          
          const type = o.mealType || (o.mealLabel ? o.mealLabel.toLowerCase() : 'unknown');
          futureBreakdown[type] = (futureBreakdown[type] || 0) + qty;
        }
      }
    });
    return { originalCost, companyContribution, payableAmount, pendingAmount, futureCost, futureCount, futureBreakdown };
  }, [filteredOrders]);

  return (
    <section className="panel">
      <div className="panel-heading split">
        <div>
          <p className="eyebrow">Expense Ledger</p>
          <h2>{title}</h2>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {availableYears.length > 0 && (
            <label className="ledger-filter" style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem', color: 'var(--muted)' }}>
              Year
              <select value={selectedYear} onChange={(event) => { setSelectedYear(event.target.value); setSelectedMonth(""); setSelectedDate(""); }}>
                <option value="">Select Year</option>
                {availableYears.map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </label>
          )}
          {filteredMonths.length > 0 && (
            <label className="ledger-filter" style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem', color: 'var(--muted)' }}>
              Month
              <select value={selectedMonth} onChange={(event) => { 
                setSelectedMonth(event.target.value); 
                setSelectedDate(""); 
                if (event.target.value) setSelectedYear(event.target.value.split("-")[0]);
              }}>
                <option value="">Select Month</option>
                {filteredMonths.map((month) => (
                  <option key={month.month} value={month.month}>
                    {month.month}
                  </option>
                ))}
              </select>
            </label>
          )}
          {availableDates.length > 0 && (
            <label className="ledger-filter" style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem', color: 'var(--muted)' }}>
              Day
              <select value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)}>
                <option value="">All Days</option>
                {availableDates.map((date) => (
                  <option key={date} value={date}>
                    {date}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>

      {baseOrders.length > 0 && (
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', padding: '0 2px' }}>
          <button style={{ padding: '6px 16px', borderRadius: '20px', border: filterMode === 'all' ? 'none' : '1px solid var(--border)', background: filterMode === 'all' ? 'var(--brand)' : 'transparent', color: filterMode === 'all' ? '#fff' : 'var(--text)', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setFilterMode('all')}>All Orders</button>
          <button style={{ padding: '6px 16px', borderRadius: '20px', border: filterMode === 'offline' ? 'none' : '1px solid var(--border)', background: filterMode === 'offline' ? 'var(--secondary)' : 'transparent', color: filterMode === 'offline' ? '#fff' : 'var(--text)', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setFilterMode('offline')}>Offline (HR Upload)</button>
          <button style={{ padding: '6px 16px', borderRadius: '20px', border: filterMode === 'online' ? 'none' : '1px solid var(--border)', background: filterMode === 'online' ? 'var(--primary)' : 'transparent', color: filterMode === 'online' ? '#fff' : 'var(--text)', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setFilterMode('online')}>Online (App/Self)</button>
        </div>
      )}

      {dynamicSummary && (
        <div className="overview-grid hr-search-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: '30px' }}>
          <article className="metric-card">
            <p>Filtered Total (Original)</p>
            <strong>{currency(dynamicSummary.originalCost)}</strong>
            <span>Based on filters</span>
          </article>
          <article className="metric-card">
            <p>Company Contribution</p>
            <strong>{currency(dynamicSummary.companyContribution)}</strong>
            <span>Subsidy applied</span>
          </article>
          <article className="metric-card">
            <p>Final Payable</p>
            <strong>{currency(dynamicSummary.payableAmount)}</strong>
            <span>Employee/Visitor share</span>
          </article>
          <article className="metric-card">
            <p>Pending Dues</p>
            <strong>{currency(dynamicSummary.pendingAmount)}</strong>
            <span>Yet to be paid</span>
          </article>
          <article className="metric-card">
            <p>Future Orders</p>
            <strong>{currency(dynamicSummary.futureCost)}</strong>
            <span style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>
              {dynamicSummary.futureCount} meals upcoming
              {Object.keys(dynamicSummary.futureBreakdown || {}).length > 0 && (
                <div style={{ marginTop: '4px', opacity: 0.9, fontWeight: '500' }}>
                  ({Object.entries(dynamicSummary.futureBreakdown)
                    .map(([type, count]) => `${count} ${type}`)
                    .join(', ')})
                </div>
              )}
            </span>
          </article>
        </div>
      )}

      {filteredOrders.length > 0 && (
        <div style={{ marginBottom: '25px', display: 'flex', gap: '12px', alignItems: 'center', background: 'rgba(56, 161, 232, 0.05)', padding: '12px 20px', borderRadius: '8px', border: '1px solid rgba(56, 161, 232, 0.1)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Consumption Breakdown:</span>
          {Object.entries(breakdown).map(([type, count]) => {
            if (count === 0 || type === 'total_meals') return null;
            const isCancelled = type === 'cancelled';
            const isNotTaken = type === 'not_taken';
            const label = isNotTaken ? "Wasted (Not Taken)" : type;
            const color = (isCancelled || isNotTaken) ? '#e74c3c' : 'var(--brand)';
            
            return (
              <div key={type} style={{ fontSize: '0.9rem', color: (isCancelled || isNotTaken) ? '#e74c3c' : '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ textTransform: isNotTaken ? 'none' : 'capitalize', color: color, fontWeight: '600' }}>{label}:</span>
                <span style={{ 
                  background: (isCancelled || isNotTaken) ? 'rgba(231, 76, 60, 0.1)' : 'var(--surface)', 
                  padding: '1px 8px', 
                  borderRadius: '4px', 
                  border: `1px solid ${(isCancelled || isNotTaken) ? 'rgba(231, 76, 60, 0.3)' : 'var(--border)'}`, 
                  fontWeight: '700' 
                }}>
                  {count}
                </span>
              </div>
            );
          })}
          <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--muted)' }}>
            Showing {filteredOrders.length} records ({breakdown.total_meals} meals)
          </span>
        </div>
      )}

      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Meal & Token</th>
              <th>Financials</th>
              <th>Origin Details</th>
              <th>Status & Payment</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '60px', color: 'var(--muted)' }}>
                  {requireMonth && !selectedMonth && !selectedYear
                    ? "Please select a year or a month to view your expense ledger and financial breakdown."
                    : (orders.length === 0 
                      ? "No records found in the system." 
                      : "No ledger records found for the selected filters.")}
                </td>
              </tr>
            )}
            {filteredOrders.map((order) => {
              const isCancelled = order.status === "cancelled";
              const isConfirmed = order.status === "confirmed";
              const today = new Date().toISOString().split('T')[0];
              
              // 48-hour audit lock calculation
              const now = new Date();
              const oDate = new Date(order.date);
              const diffHours = (now - oDate) / (1000 * 60 * 60);
              const isAuditLocked = diffHours > 48;

              const isFutureOrToday = order.date >= today;
              const isEditing = editingId === order.id;

              return (
                <tr
                  key={order._id || order.id || order.tokenNumber}
                  style={{
                    opacity: isCancelled ? 0.6 : 1,
                    cursor: onRefresh && !isCancelled && !isAuditLocked ? 'pointer' : 'default',
                    transition: 'background 0.2s'
                  }}
                  className="ledger-row"
                  onClick={() => {
                    if (onRefresh && !isCancelled && !isEditing && user?.role === 'hr' && allowEdit && !isAuditLocked) {
                      setEditingId(order.id);
                      setEditQty(order.quantity || 1);
                    }
                  }}
                >
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <div style={{ fontWeight: 'bold' }}>{order.date}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                      Placed: {order.createdAt 
                        ? (user?.role === 'visitor' 
                            ? new Date(order.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) 
                            : new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })) 
                        : 'N/A'}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontWeight: 'bold' }}>{order.mealLabel}</span>
                      {isEditing ? (
                        <div style={{ display: 'flex', gap: '4px' }} onClick={e => e.stopPropagation()}>
                          <input
                            type="number"
                            value={editQty}
                            onChange={e => setEditQty(e.target.value)}
                            style={{ width: '40px', padding: '2px', border: '1px solid var(--brand)', borderRadius: '2px' }}
                            autoFocus
                          />
                          <button onClick={() => handleUpdateQty(order.id)} style={{ padding: '2px 4px', fontSize: '0.7rem', background: 'var(--brand)', color: 'white', border: 'none', borderRadius: '2px' }}>✓</button>
                          <button onClick={() => setEditingId(null)} style={{ padding: '2px 4px', fontSize: '0.7rem', background: '#ccc', color: '#333', border: 'none', borderRadius: '2px' }}>✕</button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{ fontWeight: 'bold', color: 'var(--brand)', fontSize: '0.9rem' }}>x{order.quantity || 1}</span>
                          {onRefresh && !isCancelled && user?.role === 'hr' && allowEdit && !isAuditLocked && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--muted)', opacity: 0.5 }}>✎</span>
                          )}
                        </div>
                      )}
                    </div>
                    <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--muted)', marginTop: '2px' }}>{order.tokenNumber}</div>
                  </td>
                  <td style={{ fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                    <div style={{ color: 'var(--muted)' }}>Gross: {currency(order.originalPrice || order.totalAmount)}</div>
                    <div style={{ color: 'var(--brand)' }}>Sub: {currency(order.companyContribution || 0)}</div>
                    <div style={{ fontWeight: 'bold', color: 'var(--text)' }}>Pay: {currency(order.payableAmount || order.totalAmount)}</div>
                  </td>
                  <td style={{ fontSize: '0.8rem', maxWidth: '250px' }}>
                    <div style={{ fontWeight: 'bold', color: order.source === 'EXCEL' ? 'var(--secondary)' : 'var(--text)', textTransform: 'capitalize' }}>
                      {order.source === 'EXCEL' ? 'Offline (HR)' : 'Online'}
                    </div>
                    <div style={{ color: 'var(--muted)', lineHeight: '1.3', marginTop: '2px', wordBreak: 'break-word' }}>
                      {order.reason ? order.reason : (order.source === 'EXCEL' ? '-' : 'Self')}
                    </div>
                    {showAuth && (
                      <div style={{ color: 'var(--brand)', fontWeight: '500', marginTop: '4px' }}>
                        {order.reason ? (order.reason.includes("|") ? order.reason.split("|")[1]?.trim() : order.reason) : "System Verified"}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={`status-badge ${order.status}`} style={{ display: 'inline-block', marginBottom: '4px' }}>
                      {order.status}
                    </span>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'capitalize' }}>
                      {order.paymentStatus === 'pending_excel' ? 'Pending (Excel)' : (order.paymentStatus || "paid")}
                    </div>
                    {showAuditLock && isAuditLocked && !isCancelled && (
                      <div style={{ fontSize: '0.65rem', color: 'var(--muted)', fontStyle: 'italic', marginTop: '2px' }}>🔒 Locked (48h+)</div>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {isConfirmed && isFutureOrToday && onRefresh && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleCancel(order.tokenNumber); }}
                          style={{ padding: '4px 8px', fontSize: '0.8rem', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                        >
                          Cancel
                        </button>
                      )}
                      {!isCancelled && onRefresh && user?.role === 'hr' && allowEdit && !isAuditLocked && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); setEditingId(order.id); setEditQty(order.quantity || 1); }}
                          style={{ padding: '4px 8px', fontSize: '0.8rem', background: 'var(--brand)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

