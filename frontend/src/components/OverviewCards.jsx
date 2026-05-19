import React from "react";

export function OverviewCards({ dashboard }) {
  const mealEntries = Object.entries(dashboard.mealConfig);

  return (
    <section className="overview-grid">
      {mealEntries.map(([key, meal]) => (
        <article key={key} className="metric-card">
          <p>{meal.label}</p>
          <strong>
            {meal.startHour}:00 - {meal.endHour}:00
          </strong>
          <span>Cutoff: {meal.cutoffMinutes} minutes before serving</span>
        </article>
      ))}
    </section>
  );
}
