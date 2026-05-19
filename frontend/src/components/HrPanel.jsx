import React, { useEffect, useState } from "react";
import { api } from "../config/api";

export function HrPanel({ user }) {
  const [summary, setSummary] = useState(null);
  const [message, setMessage] = useState("");
  const [exportStatus, setExportStatus] = useState("");
  const [searchEmployeeId, setSearchEmployeeId] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [searchStatus, setSearchStatus] = useState("");
  const [form, setForm] = useState({
    date: "",
    mealType: "lunch",
    quantity: 12,
    note: "Guest hospitality booking"
  });

  async function refresh() {
    const data = await api.getHrSummary();
    setSummary(data);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function placeBulk(event) {
    event.preventDefault();

    try {
      const order = await api.placeBulkOrder({
        date: form.date,
        mealType: form.mealType,
        quantity: Number(form.quantity),
        note: form.note
      });
      setMessage(`Bulk order created. Token: ${order.tokenNumber}`);
      refresh();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function exportReport() {
    try {
      const csv = await api.exportHrReport();
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "hr-payables-report.csv";
      link.click();
      URL.revokeObjectURL(url);
      setExportStatus("HR report exported successfully.");
    } catch (error) {
      setExportStatus(error.message);
    }
  }

  async function handleEmployeeSearch(event) {
    event.preventDefault();

    try {
      const result = await api.getEmployeeSummary(searchEmployeeId.trim());
      setSearchResult(result);
      setSearchStatus(result.history.length ? "" : "No meal history found for this employee ID.");
    } catch (error) {
      setSearchResult(null);
      setSearchStatus(error.message);
    }
  }

  if (!summary) {
    return <section className="panel"><p>Loading HR data...</p></section>;
  }

  return (
    <>
      <section className="overview-grid">
        <article className="metric-card">
          <p>Total Company Payable</p>
          <strong>Rs. {summary.totalCompanyPayable}</strong>
          <span>Calculated from employee and HR meal orders.</span>
        </article>
        <article className="metric-card">
          <p>Visitor Meals</p>
          <strong>{summary.visitorMeals}</strong>
          <span>Visitor orders tracked separately from payroll expense.</span>
        </article>
        <article className="metric-card">
          <p>Order Volume</p>
          <strong>{summary.orderVolume}</strong>
          <span>Total system order records.</span>
        </article>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <p className="eyebrow">Bulk Guest Order</p>
          <h2>Advance hospitality booking for more than 10 meals</h2>
        </div>
        <form onSubmit={placeBulk} className="form-grid">
          <label>
            Booking Date
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          </label>
          <label>
            Meal Type
            <select value={form.mealType} onChange={(e) => setForm({ ...form, mealType: e.target.value })}>
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="snacks">Evening Snacks</option>
            </select>
          </label>
          <label>
            Quantity
            <input type="number" min="11" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
          </label>
          <label className="full-span">
            Purpose
            <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} required />
          </label>
          <button type="submit" className="primary-button">Create Bulk Order</button>
        </form>
        {message && <p className="success-text">{message}</p>}
      </section>

      <section className="panel">
        <div className="panel-heading">
          <p className="eyebrow">Employee Search</p>
          <h2>Find employee payable by employee ID</h2>
        </div>
        <form onSubmit={handleEmployeeSearch} className="inline-form">
          <input
            value={searchEmployeeId}
            onChange={(e) => setSearchEmployeeId(e.target.value.toUpperCase())}
            placeholder="Enter employee ID like TSC1001"
            required
          />
          <button type="submit" className="primary-button">Search</button>
        </form>
        {searchStatus && <p className="success-text">{searchStatus}</p>}
        {searchResult && (
          <>
            <div className="overview-grid hr-search-grid">
              <article className="metric-card">
                <p>Total Expense</p>
                <strong>Rs. {searchResult.totalExpense}</strong>
                <span>Payable amount accumulated from the employee meal history.</span>
              </article>
              <article className="metric-card">
                <p>Booked Days</p>
                <strong>{Object.keys(searchResult.byDay).length}</strong>
                <span>Number of unique working days with recorded meal orders.</span>
              </article>
            </div>
            <div className="table-shell">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Meal</th>
                    <th>Qty</th>
                    <th>Token</th>
                    <th>Status</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {searchResult.history.map((order) => (
                    <tr key={order._id || order.id}>
                      <td>{order.date}</td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                        {order.createdAt ? new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : 'N/A'}
                      </td>
                      <td>{order.mealLabel}</td>
                      <td>{order.quantity}</td>
                      <td>{order.tokenNumber}</td>
                      <td>{order.status}</td>
                      <td>Rs. {order.totalAmount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="panel">
        <div className="panel-heading">
          <p className="eyebrow">Payable Breakdown</p>
          <h2>Employee-wise month view</h2>
        </div>
        <button type="button" className="primary-button" onClick={exportReport}>Export CSV Report</button>
        {exportStatus && <p className="success-text">{exportStatus}</p>}
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Meals</th>
                <th>Total Amount</th>
                <th>Paid Amount</th>
                <th>Pending Dues</th>
              </tr>
            </thead>
            <tbody>
              {summary.payablesByEmployee?.map((row) => (
                <tr key={row.requesterId}>
                  <td>{row.requesterId}</td>
                  <td>{row.requesterName}</td>
                  <td>{row.department}</td>
                  <td>{row.orders}</td>
                  <td>Rs. {row.amount}</td>
                  <td className="success-text">Rs. {row.paidAmount || 0}</td>
                  <td className="warning-text">Rs. {row.pendingAmount || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {summary.payablesByVisitor && summary.payablesByVisitor.length > 0 && (
        <section className="panel">
          <div className="panel-heading">
            <p className="eyebrow">Visitor Reports</p>
            <h2>Visitor payment & transaction details</h2>
          </div>
          <div className="table-shell">
            <table>
              <thead>
                <tr>
                  <th>Visitor ID</th>
                  <th>Name</th>
                  <th>Meals</th>
                  <th>Total Amount</th>
                  <th>Paid Amount</th>
                  <th>Pending Amount</th>
                </tr>
              </thead>
              <tbody>
                {summary.payablesByVisitor.map((row) => (
                  <tr key={row.requesterId}>
                    <td>{row.requesterId}</td>
                    <td>{row.requesterName}</td>
                    <td>{row.orders}</td>
                    <td>Rs. {row.amount}</td>
                    <td className="success-text">Rs. {row.paidAmount || 0}</td>
                    <td className="warning-text">Rs. {row.pendingAmount || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
