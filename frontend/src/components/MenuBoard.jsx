import React from "react";

export function MenuBoard({ weeklyMenu }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <p className="eyebrow">Working Menu</p>
        <h2>Weekly meal plan</h2>
      </div>
      <div className="menu-grid">
        {Object.entries(weeklyMenu).map(([day, meals]) => (
          <article key={day} className="menu-card">
            <h3>{day}</h3>
            {Object.entries(meals).map(([mealType, items]) => (
              <div key={mealType}>
                <strong style={{ textTransform: 'capitalize', color: 'var(--brand)' }}>{mealType}</strong>
                <p>{items.join(" | ")}</p>
              </div>
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}
