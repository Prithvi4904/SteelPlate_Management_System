import React, { useMemo, useState } from "react";
import { api } from "../config/api";
import { useToast } from "./Toast";

function getDefaultEndDate(startDate) {
  if (!startDate) return "";
  const date = new Date(`${startDate}T00:00:00`);
  date.setDate(date.getDate() + 30);
  return date.toISOString().slice(0, 10);
}

export function BookingPanel({ user, workingDates, onOrdersCreated }) {
  const showToast = useToast();
  const [mode, setMode] = useState("single");
  const [form, setForm] = useState({
    date: workingDates[0] || "",
    mealType: "breakfast",
    quantity: 1,
    startDate: workingDates[0] || "",
    endDate: workingDates[workingDates.length - 1] || ""
  });
  const [status, setStatus] = useState({ type: "", message: "" });
  const isVisitor = user.role === "visitor";

  const filteredDates = useMemo(() => workingDates.slice(0, 22), [workingDates]);

  async function submitOrder(event) {
    event.preventDefault();
    setStatus({ type: "", message: "" });

    try {
      if (mode === "single") {
        const created = await api.placeOrder({
          date: form.date,
          mealType: form.mealType,
          quantity: Number(form.quantity)
        });
        onOrdersCreated([created]);
        const msg = isVisitor
            ? `Visitor order confirmed! Token: ${created.tokenNumber}`
            : `Order confirmed! Token: ${created.tokenNumber}`;
        showToast(msg);
        setStatus({ type: "success", message: msg });
        return;
      }

      const createdOrders = await api.placeMonthlyOrder({
        mealType: form.mealType,
        startDate: form.startDate,
        endDate: form.endDate || getDefaultEndDate(form.startDate)
      });
      onOrdersCreated(createdOrders);
      const msg = `${createdOrders.length} recurring bookings created successfully!`;
      showToast(msg);
      setStatus({ type: "success", message: msg });
    } catch (error) {
      showToast(error.message, "error");
      setStatus({ type: "error", message: error.message });
    }
  }

  return (
    <section className="panel">
      <div className="panel-heading split">
        <div>
          <p className="eyebrow">Place Order</p>
          <h2>{isVisitor ? "Book visitor meals" : "Book your meals"}</h2>
        </div>
        {!isVisitor && (
          <div className="segmented">
            <button type="button" className={mode === "single" ? "active" : ""} onClick={() => setMode("single")}>
              Single Day
            </button>
            <button type="button" className={mode === "monthly" ? "active" : ""} onClick={() => setMode("monthly")}>
              Recurring Plan
            </button>
          </div>
        )}
      </div>

      <form onSubmit={submitOrder} className="form-grid">
        {mode === "single" && (
          <>
            <label>
              Booking Date
              <select value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}>
                {filteredDates.map((date) => (
                  <option key={date} value={date}>
                    {date}
                  </option>
                ))}
              </select>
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
              <input
                type="number"
                min="1"
                max={user.role === "visitor" ? "5" : "10"}
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </label>
          </>
        )}

        {mode === "monthly" && (
          <>
            <label>
              Start Date
              <select value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })}>
                {filteredDates.map((date) => (
                  <option key={date} value={date}>
                    {date}
                  </option>
                ))}
              </select>
            </label>
            <label>
              End Date
              <select value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })}>
                {filteredDates.map((date) => (
                  <option key={date} value={date}>
                    {date}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Meal Type
              <select value={form.mealType} onChange={(e) => setForm({ ...form, mealType: e.target.value })}>
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="snacks">Evening Snacks</option>
              </select>
            </label>
          </>
        )}

        <button className="primary-button" type="submit">
          {mode === "single" ? "Confirm Order" : "Create Recurring Booking"}
        </button>
      </form>

      {status.message && <p className={status.type === "error" ? "error-text" : "success-text"}>{status.message}</p>}
    </section>
  );
}
