import React, { useState, useMemo } from "react";

export function RecurringOrdersPanel({ title, orders }) {
  const [selectedMonth, setSelectedMonth] = useState("");

  const groupedOrders = useMemo(() => {
    const groups = {};
    orders.forEach(o => {
      // Group by mealType and the minute the order was placed
      const placedKey = new Date(o.createdAt).toISOString().slice(0, 16); 
      const key = `${placedKey}-${o.mealType}`;
      if (!groups[key]) {
        groups[key] = {
          placedOn: o.createdAt,
          mealLabel: o.mealLabel,
          dates: [],
        };
      }
      groups[key].dates.push(o.date);
    });

    const result = Object.values(groups).map(g => {
      g.dates.sort();
      return {
        fromDate: g.dates[0],
        toDate: g.dates[g.dates.length - 1],
        placedOn: g.placedOn,
        mealLabel: g.mealLabel,
      };
    });

    result.sort((a, b) => new Date(b.placedOn) - new Date(a.placedOn));
    return result;
  }, [orders]);

  const filteredGroups = useMemo(() => {
    if (!selectedMonth) return groupedOrders;
    return groupedOrders.filter(g => g.fromDate.startsWith(selectedMonth));
  }, [groupedOrders, selectedMonth]);

  return (
    <section className="panel">
      <div className="panel-heading split">
        <div>
          <p className="eyebrow">Recurring Orders</p>
          <h2>{title}</h2>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '15px', padding: '15px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)', alignItems: 'flex-end' }}>
        <label style={{ flex: 1, maxWidth: '250px' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>Select Month</span>
          <input type="month" className="form-input" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} />
        </label>
        <button
          className="ghost-button"
          onClick={() => setSelectedMonth("")}
          style={{ height: '38px', padding: '0 15px' }}
        >
          Clear
        </button>
      </div>

      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>From Date</th>
              <th>To Date</th>
              <th>Placed On</th>
              <th>Meal</th>
            </tr>
          </thead>
          <tbody>
            {filteredGroups.length === 0 && (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '60px', color: 'var(--muted)' }}>
                  No recurring orders found.
                </td>
              </tr>
            )}
            {filteredGroups.map((group, idx) => (
              <tr key={idx}>
                <td style={{ fontWeight: 'bold' }}>{group.fromDate}</td>
                <td style={{ fontWeight: 'bold' }}>{group.toDate}</td>
                <td style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                  {new Date(group.placedOn).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                </td>
                <td>{group.mealLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
