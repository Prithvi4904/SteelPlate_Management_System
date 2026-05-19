import React, { useState } from "react";
import { api } from "../config/api";
import { useToast } from "./Toast";

export function BulkOrderPanel({ onCreated }) {
  const showToast = useToast();
  const [form, setForm] = useState({
    date: "",
    mealType: "lunch",
    quantity: 12,
    note: "Guest hospitality booking"
  });

  async function submit(event) {
    event.preventDefault();

    try {
      const order = await api.placeBulkOrder({
        date: form.date,
        mealType: form.mealType,
        quantity: Number(form.quantity),
        note: form.note
      });
      showToast(`Bulk hospitality order created! Token: ${order.tokenNumber}`);
      if (onCreated) {
        await onCreated();
      }
    } catch (error) {
      showToast(error.message, "error");
    }
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <p className="eyebrow">Bulk Booking</p>
        <h2>Guest hospitality meals in a dedicated HR page</h2>
      </div>
      <form onSubmit={submit} className="form-grid">
        <label>
          Booking Date
          <input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required />
        </label>
        <label>
          Meal Type
          <select value={form.mealType} onChange={(event) => setForm({ ...form, mealType: event.target.value })}>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="snacks">Evening Snacks</option>
          </select>
        </label>
        <label>
          Quantity
          <input type="number" min="11" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} required />
        </label>
        <label className="full-span">
          Purpose
          <textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} required />
        </label>
        <button type="submit" className="primary-button">Create Bulk Booking</button>
      </form>
    </section>
  );
}
