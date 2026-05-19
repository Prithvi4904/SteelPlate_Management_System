import React, { useEffect, useState } from "react";
import { api } from "../config/api";

export function StaffMonitor({ initialToken = "" }) {
  const [staffData, setStaffData] = useState({ activeOrders: [], futureOrders: [], summary: { todayMealCount: 0, pendingVerification: 0, futureOrderCount: 0 } });
  const [tokenNumber, setTokenNumber] = useState(initialToken);
  const [status, setStatus] = useState("");

  async function refresh() {
    const data = await api.getStaffOrders();
    setStaffData(data);
  }

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    setTokenNumber(initialToken || "");
  }, [initialToken]);

  async function handleVerify(event) {
    event.preventDefault();
    try {
      const order = await api.verifyToken({ tokenNumber });
      setStatus(`Token ${order.tokenNumber} verified and marked as served.`);
      setTokenNumber("");
      refresh();
    } catch (error) {
      setStatus(error.message);
    }
  }

  return (
    <section className="panel">
      <div className="panel-heading split">
        <div>
          <p className="eyebrow">Canteen Monitor</p>
          <h2>Live token verification desk</h2>
        </div>
        <div className="mini-stats">
          <span>Meals today: <strong>{staffData.summary.todayMealCount}</strong></span>
          <span style={{ color: 'var(--brand)' }}>Awaiting: <strong>{staffData.summary.pendingVerification}</strong></span>
          <span style={{ color: '#e74c3c' }}>Expired: <strong>{staffData.summary.notTakenCount || 0}</strong></span>
          <span>Future: {staffData.summary.futureOrderCount}</span>
        </div>
      </div>

      <form onSubmit={handleVerify} className="inline-form">
        <input value={tokenNumber} onChange={(e) => setTokenNumber(e.target.value)} placeholder="Enter token number" required />
        <button type="submit" className="primary-button">Verify Token</button>
      </form>
      {status && <p className="success-text" style={{ padding: '10px', borderRadius: '4px', background: 'rgba(46, 204, 113, 0.1)', border: '1px solid rgba(46, 204, 113, 0.3)' }}>{status}</p>}

      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>Token</th>
              <th>Time</th>
              <th>Name</th>
              <th>Meal</th>
              <th>Date</th>
              <th>Qty</th>
              <th>Status</th>
              <th>Payment</th>
            </tr>
          </thead>
          <tbody>
             {staffData.activeOrders.map((order) => (
              <tr key={order._id || order.id || order.tokenNumber}>
                <td>{order.tokenNumber}</td>
                <td style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                  {order.createdAt ? new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : 'N/A'}
                </td>
                <td>{order.requesterName}</td>
                <td>{order.mealLabel}</td>
                <td>{order.date}</td>
                <td>{order.quantity}</td>
                <td>
                  <span className={`status-badge ${order.status}`} style={{
                    color: order.status === 'not_taken' ? '#e74c3c' : (order.status === 'served' ? '#2ecc71' : 'var(--brand)'),
                    background: order.status === 'not_taken' ? 'rgba(231, 76, 60, 0.1)' : (order.status === 'served' ? 'rgba(46, 204, 113, 0.1)' : 'rgba(56, 161, 232, 0.1)'),
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    border: `1px solid ${order.status === 'not_taken' ? 'rgba(231, 76, 60, 0.2)' : (order.status === 'served' ? 'rgba(46, 204, 113, 0.2)' : 'rgba(56, 161, 232, 0.2)')}`
                  }}>
                    {order.status === 'not_taken' ? 'Expired' : (order.status === 'confirmed' ? 'Awaiting' : order.status)}
                  </span>
                </td>
                <td>{order.paymentStatus || "paid"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <p className="eyebrow">Future Orders</p>
          <h2>Upcoming scheduled meals visible to the canteen team</h2>
        </div>
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Token</th>
                <th>Name</th>
                <th>Meal</th>
                <th>Qty</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
               {staffData.futureOrders.map((order) => (
                <tr key={`future-${order._id || order.tokenNumber}`}>
                  <td>{order.date}</td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                    {order.createdAt ? new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : 'N/A'}
                  </td>
                  <td>{order.tokenNumber}</td>
                  <td>{order.requesterName}</td>
                  <td>{order.mealLabel}</td>
                  <td>{order.quantity}</td>
                  <td>{order.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
