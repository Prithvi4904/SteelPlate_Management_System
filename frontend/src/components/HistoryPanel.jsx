import React, { useState, useMemo } from "react";
import { api } from "../config/api";
import { useToast } from "./Toast";

export function HistoryPanel({ title, orders, showExpense = true, onRefresh }) {
  const showToast = useToast();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [filterMode, setFilterMode] = useState("all");

  const handleStartDateChange = (val) => {
    setStartDate(val);
    if (endDate && val > endDate) {
      setEndDate(val);
    }
  };

  const handleEndDateChange = (val) => {
    if (startDate && val < startDate) {
      setEndDate(startDate);
    } else {
      setEndDate(val);
    }
  };

  const baseOrders = useMemo(() => {
    if (!startDate || !endDate) return [];
    return orders.filter(order => {
      if (order.date < startDate) return false;
      if (order.date > endDate) return false;
      return true;
    });
  }, [orders, startDate, endDate]);

  const filteredOrders = useMemo(() => {
    if (filterMode === 'offline') return baseOrders.filter(o => o.source === 'EXCEL');
    if (filterMode === 'online') return baseOrders.filter(o => o.source !== 'EXCEL');
    return baseOrders;
  }, [baseOrders, filterMode]);

  const total = useMemo(() => {
    return baseOrders.reduce((sum, order) => {
      const amt = parseFloat(order.payableAmount || order.totalAmount || 0);
      return sum + (order.status !== 'cancelled' ? amt : 0);
    }, 0);
  }, [baseOrders]);

  const offlineTotal = useMemo(() => {
    return baseOrders.filter(o => o.source === 'EXCEL').reduce((sum, order) => {
      const amt = parseFloat(order.payableAmount || order.totalAmount || 0);
      return sum + (order.status !== 'cancelled' ? amt : 0);
    }, 0);
  }, [baseOrders]);

  const onlineTotal = useMemo(() => {
    return baseOrders.filter(o => o.source !== 'EXCEL').reduce((sum, order) => {
      const amt = parseFloat(order.payableAmount || order.totalAmount || 0);
      return sum + (order.status !== 'cancelled' ? amt : 0);
    }, 0);
  }, [baseOrders]);

  const breakdown = useMemo(() => {
    const counts = { breakfast: 0, lunch: 0, snacks: 0, cancelled: 0 };
    baseOrders.forEach(o => {
      if (o.status === 'cancelled') {
        counts.cancelled++;
      } else {
        counts[o.mealType] = (counts[o.mealType] || 0) + (o.quantity || 1);
      }
    });
    return counts;
  }, [baseOrders]);

  return (
    <section className="panel">
      <div className="panel-heading split">
        <div>
          <p className="eyebrow">Order History</p>
          <h2>{title}</h2>
        </div>
        {showExpense && (
          <div style={{ textAlign: 'right' }}>
            <div className="amount-chip" style={{ fontSize: '1.1rem' }}>Total: Rs. {total.toFixed(2)}</div>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.75rem', color: 'var(--muted)' }}>
              {baseOrders.length} records in range
            </p>
            {baseOrders.length > 0 && (
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '4px' }}>
                {Object.entries(breakdown).map(([type, count]) => {
                  if (count === 0) return null;
                  const isCancelled = type === 'cancelled';
                  return (
                    <span key={type} style={{
                      fontSize: '0.7rem',
                      color: isCancelled ? '#e74c3c' : 'var(--muted)',
                      background: isCancelled ? 'rgba(231, 76, 60, 0.1)' : 'rgba(255,255,255,0.03)',
                      padding: '1px 6px',
                      borderRadius: '4px',
                      border: `1px solid ${isCancelled ? 'rgba(231, 76, 60, 0.2)' : 'rgba(255,255,255,0.05)'}`,
                      fontWeight: isCancelled ? '600' : 'normal'
                    }}>
                      <span style={{ textTransform: 'capitalize', color: isCancelled ? '#e74c3c' : 'var(--brand)', fontWeight: '600' }}>
                        {isCancelled ? 'Cancelled' : type[0].toUpperCase()}:
                      </span> {count}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '15px', padding: '15px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)', alignItems: 'flex-end' }}>
        <label style={{ flex: 1 }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>From Date</span>
          <input type="date" className="form-input" value={startDate} onChange={(e) => handleStartDateChange(e.target.value)} max={endDate || undefined} />
        </label>
        <label style={{ flex: 1 }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>To Date</span>
          <input type="date" className="form-input" value={endDate} onChange={(e) => handleEndDateChange(e.target.value)} min={startDate || undefined} />
        </label>
        <button
          className="ghost-button"
          onClick={() => { setStartDate(""); setEndDate(""); setFilterMode("all"); }}
          style={{ height: '38px', padding: '0 15px' }}
        >
          Clear
        </button>
      </div>

      {baseOrders.length > 0 && (
        <div className="overview-grid hr-search-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', padding: '15px' }}>
          <article className="metric-card" style={{ cursor: 'pointer', border: filterMode === 'all' ? '2px solid var(--brand)' : '1px solid var(--border)' }} onClick={() => setFilterMode('all')}>
            <p>Total Cost</p>
            <strong>Rs. {total.toFixed(2)}</strong>
          </article>
          <article className="metric-card" style={{ cursor: 'pointer', border: filterMode === 'offline' ? '2px solid var(--secondary)' : '1px solid var(--border)' }} onClick={() => setFilterMode('offline')}>
            <p>Offline Cost</p>
            <strong style={{ color: 'var(--secondary)' }}>Rs. {offlineTotal.toFixed(2)}</strong>
          </article>
          <article className="metric-card" style={{ cursor: 'pointer', border: filterMode === 'online' ? '2px solid var(--primary)' : '1px solid var(--border)' }} onClick={() => setFilterMode('online')}>
            <p>Online Cost</p>
            <strong style={{ color: 'var(--primary)' }}>Rs. {onlineTotal.toFixed(2)}</strong>
          </article>
        </div>
      )}

      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Meal & Token</th>
              <th>Amount</th>
              <th>Origin Details</th>
              <th>Status & Payment</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '60px', color: 'var(--muted)' }}>
                  {!startDate || !endDate
                    ? "Please select both 'From' and 'To' dates to view your order history."
                    : "No orders match the selected filters."}
                </td>
              </tr>
            )}
            {filteredOrders.map((order) => {
              const isCancelled = order.status === "cancelled";

              return (
                <tr key={order._id || order.id || order.tokenNumber} style={{ opacity: isCancelled ? 0.6 : 1 }}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <div style={{ fontWeight: 'bold' }}>{order.date}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                      Placed: {order.createdAt ? new Date(order.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : 'N/A'}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontWeight: 'bold' }}>{order.mealLabel}</span>
                      <span style={{ color: 'var(--brand)', fontWeight: 'bold', fontSize: '0.85rem' }}>x{order.quantity || 1}</span>
                    </div>
                    <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--muted)', marginTop: '2px' }}>{order.tokenNumber}</div>
                  </td>
                  <td style={{ fontWeight: 'bold' }}>Rs. {parseFloat(order.payableAmount || order.totalAmount || 0).toFixed(2)}</td>
                  <td style={{ fontSize: '0.8rem', maxWidth: '250px' }}>
                    <div style={{ fontWeight: 'bold', color: order.source === 'EXCEL' ? 'var(--secondary)' : 'var(--text)', textTransform: 'capitalize' }}>
                      {order.source === 'EXCEL' ? 'Offline (HR)' : 'Online'}
                    </div>
                    <div style={{ color: 'var(--muted)', lineHeight: '1.3', marginTop: '2px', wordBreak: 'break-word' }}>
                      {order.reason ? order.reason : (order.source === 'EXCEL' ? '-' : 'Self')}
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${order.status}`} style={{ display: 'inline-block', marginBottom: '4px' }}>
                      {order.status === 'not_taken' ? 'Not Taken' : order.status}
                    </span>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'capitalize' }}>
                      {order.paymentStatus === 'pending_excel' ? 'Pending (Excel)' : (order.paymentStatus || "paid")}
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

