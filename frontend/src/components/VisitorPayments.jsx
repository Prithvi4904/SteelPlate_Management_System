import React from "react";

export function VisitorPayments({ orders }) {
  // Only show orders that have some financial transaction (paid or pending)
  const paymentOrders = orders.filter(o => o.status !== 'cancelled');

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Financial Ledger</p>
          <h2>Your Payment Records</h2>
        </div>
      </div>

      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Token ID</th>
              <th>Meal Type</th>
              <th className="num">Amount Paid</th>
              <th>Method</th>
              <th>Status</th>
              <th>Transaction ID</th>
            </tr>
          </thead>
          <tbody>
            {paymentOrders.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>No payment records found.</td>
              </tr>
            ) : (
              paymentOrders.map((order) => (
                <tr key={order.id}>
                  <td>{order.date}</td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{order.tokenNumber}</td>
                  <td>{order.mealLabel}</td>
                  <td className="num" style={{ fontWeight: 'bold', color: 'var(--brand)' }}>
                    Rs. {parseFloat(order.paidAmount || order.payableAmount || 0).toFixed(2)}
                  </td>
                  <td>{order.paymentMethod === 'upi_qr' ? 'UPI / QR' : 'Spot Payment'}</td>
                  <td>
                    <span className={`status-badge ${order.status}`}>
                      {order.status === 'not_taken' ? 'Not Taken' : order.status}
                    </span>
                  </td>
                  <td className="mono" style={{ fontSize: '0.85rem' }}>
                    {order.paymentReference || 'VERIFIED'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--line)' }}>
        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--muted)' }}>
          <strong>Note:</strong> Visitor payments are processed instantly during token verification. Please contact the canteen desk for any refund queries.
        </p>
      </div>
    </section>
  );
}
