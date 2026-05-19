import React from "react";
import { Link } from "react-router-dom";

export function RoleAccessCards({ roles }) {
  return (
    <section className="role-switcher">
      {roles.map((role) => (
        <Link key={role.role} to={`/login/${role.role}`} className="role-card-link">
          <article className="role-card-panel">
            <span>{role.title}</span>
            <small>{role.description}</small>
          </article>
        </Link>
      ))}
    </section>
  );
}
