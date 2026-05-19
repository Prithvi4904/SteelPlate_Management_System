import React from "react";

export function RoleSwitcher({ roles, activeRole, onChange }) {
  return (
    <div className="role-switcher">
      {roles.map((role) => (
        <button
          key={role.role}
          type="button"
          className={activeRole === role.role ? "active" : ""}
          onClick={() => onChange(role.role)}
        >
          <span>{role.title}</span>
          <small>{role.description}</small>
        </button>
      ))}
    </div>
  );
}
