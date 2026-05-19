import React from "react";
import { Link } from "react-router-dom";

export function PortalSectionCards({ items }) {
  return (
    <section className="overview-grid portal-card-grid">
      {items.map((item) => (
        <Link key={item.to} to={item.to} className="role-card-link">
          <article className="metric-card portal-section-card">
            <p>{item.kicker}</p>
            <strong>{item.title}</strong>
            <span>{item.description}</span>
          </article>
        </Link>
      ))}
    </section>
  );
}
