import React from "react";
import { LoginPanel } from "../components/LoginPanel";

export function RoleLoginPage({ role, onAuth }) {
  const config = {
    employee: {
      title: "Employee Login",
      description: "Enter your employee ID, department, and phone number. HR staff access this page too."
    },
    visitor: {
      title: "Visitor Login",
      description: "Verify your visitor ID and phone to book meals and receive digital tokens."
    },
    staff: {
      title: "Staff Login",
      description: ""
    }
  };

  return (
    <LoginPanel
      activeRole={role}
      onAuth={onAuth}
      title={config[role]?.title || "Login"}
      description={config[role]?.description}
      showBackLink
    />
  );
}