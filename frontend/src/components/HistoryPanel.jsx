import React, { useState, useMemo } from "react";
import { api } from "../config/api";
import { useToast } from "./Toast";

export function HistoryPanel({ title, orders, showExpense = true, onRefresh }) {
  const showToast = useToast();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filteredOrders = useMemo(() => {
    if (!startDate || !endDate) return [];
    return orders.filter(order => {
      if (order.date < startDate) return false;
      if (order.date > endDate) return false;
      return true;
    });
  }, [orders, startDate, endDate]);

  const total = useMemo(() => {
    return filteredOrders.reduce((sum, order) => {
      const amt = parseFloat(order.payableAmount || order.totalAmount || 0);
      return sum + (order.status !== 'cancelled' ? amt : 0);
    }, 0);
  }, [filteredOrders]);

  const breakdown = useMemo(() => {
    const counts = { breakfast: 0, lunch: 0, snacks: 0, cancelled: 0 };
    filteredOrders.forEach(o => {
      if (o.status === 'cancelled') {
        counts.cancelled++;
      } else {
        counts[o.mealType] = (counts[o.mealType] || 0) + (o.quantity || 1);
      }
    });
    return counts;
  }, [filteredOrders]);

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
              {filteredOrders.length} records in range
            </p>
            {filteredOrders.length > 0 && (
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
          <input type="date" className="form-input" value={startDate} onChange={(e) => setStartDate(e.target.value)} max={endDate || undefined} />
        </label>
        <label style={{ flex: 1 }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>To Date</span>
          <input type="date" className="form-input" value={endDate} onChange={(e) => setEndDate(e.target.value)} min={startDate || undefined} />
        </label>
        <button 
          className="ghost-button" 
          onClick={() => { setStartDate(""); setEndDate(""); }}
          style={{ height: '38px', padding: '0 15px' }}
        >
          Clear
        </button>
      </div>

      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>Meal</th>
              <th>Token</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Amount</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '60px', color: 'var(--muted)' }}>
                  {!startDate || !endDate 
                    ? "Please select both 'From' and 'To' dates to view your order history." 
                    : "No orders found for the selected date range."}
                </td>
              </tr>
            )}
             {filteredOrders.map((order) => {
               const isCancelled = order.status === "cancelled";
               
               return (
                 <tr key={order._id || order.id || order.tokenNumber} style={{ opacity: isCancelled ? 0.6 : 1 }}>
                   <td>{order.date}</td>
                   <td style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                      {order.createdAt ? new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : 'N/A'}
                    </td>
                   <td>{order.mealLabel}</td>
                   <td style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{order.tokenNumber}</td>
                   <td>
                     <span className={`status-badge ${order.status}`}>
                       {order.status === 'not_taken' ? 'Not Taken' : order.status}
                     </span>
                   </td>
                   <td style={{ textTransform: 'capitalize' }}>{order.paymentStatus || "paid"}</td>
                   <td>Rs. {parseFloat(order.payableAmount || order.totalAmount || 0).toFixed(2)}</td>
                   <td>{order.source}</td>
                 </tr>
               );
             })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

