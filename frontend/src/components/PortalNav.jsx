import React from "react";
import { NavLink } from "react-router-dom";

export function PortalNav({ items }) {
  return (
    <nav className="portal-nav">
      {items.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => isActive ? "active" : ""}>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
