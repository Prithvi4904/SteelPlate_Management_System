import React from "react";

export function SessionBanner({ user, onLogout, compact = false }) {
  return (
    <section className={`panel identity-banner${compact ? " compact" : ""}`}>
      <div>
        <p className="eyebrow">Logged In</p>
        <h2>{user.name}</h2>
      </div>
      <div className="identity-meta">
        <span>{user.employeeId || user.visitorId || user.username}</span>
        <span>{user.department || user.role}</span>
        <span>{user.phone}</span>
        <button type="button" className="ghost-button" onClick={onLogout}>Logout</button>
      </div>
    </section>
  );
}
