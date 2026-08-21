import React, { useState } from "react";
import { Link } from "react-router-dom";
import { api, setAuthToken } from "../config/api";
import { saveSession } from "../utils/storage";

const initialForms = {
  employee: { employeeId: "", department: "" },
  visitor: { visitorId: "", phone: "" },
  staff: { username: "", password: "" }
};

export function LoginPanel({ activeRole, onAuth, title, description, showBackLink = false }) {
  const [forms, setForms] = useState(initialForms);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateForm(field, value) {
    setForms((current) => ({
      ...current,
      [activeRole]: { ...current[activeRole], [field]: value }
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      let response;
      if (activeRole === "employee") {
        response = await api.registerEmployee(forms.employee);
      } else if (activeRole === "visitor") {
        response = await api.registerVisitor(forms.visitor);
      } else {
        response = await api.loginStaff(forms[activeRole]);
      }
      setAuthToken(response.token);
      saveSession(response);
      onAuth(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const isStaff = activeRole === "staff";
  const isVisitor = activeRole === "visitor";

  return (
    <div className={`lp-shell${isStaff ? " lp-staff" : ""}${isVisitor ? " lp-visitor" : ""}`}>
      <section className="lp-card">
        <div className="lp-header">
          <h2 className="lp-title">{title || "Access Portal"}</h2>
          {description && <p className="lp-desc">{description}</p>}
        </div>

        <form onSubmit={handleSubmit} className="lp-form">
          {activeRole === "employee" && (
            <>
              <label className="lp-label">
                Department
                <select
                  className="lp-input"
                  value={forms.employee.department}
                  onChange={(e) => updateForm("department", e.target.value)}
                  required
                >
                  <option value="" disabled>Select Department</option>
                  <option value="Operations">Operations</option>
                  <option value="Finance">Finance</option>
                  <option value="HR">HR</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Management">Management</option>
                  <option value="IT">IT</option>
                  <option value="Production">Production</option>
                </select>
              </label>
              <label className="lp-label">
                Employee ID
                <input
                  className="lp-input"
                  value={forms.employee.employeeId}
                  onChange={(e) => updateForm("employeeId", e.target.value)}
                  placeholder="Enter Employee ID"
                  required
                />
              </label>
            </>
          )}

          {activeRole === "visitor" && (
            <>
              <label className="lp-label">
                Visitor ID
                <input
                  className="lp-input"
                  value={forms.visitor.visitorId}
                  onChange={(e) => updateForm("visitorId", e.target.value)}
                  placeholder="Enter Visitor ID"
                  required
                />
              </label>
              <label className="lp-label">
                Phone
                <input
                  className="lp-input"
                  value={forms.visitor.phone}
                  onChange={(e) => updateForm("phone", e.target.value)}
                  placeholder="Enter Phone Number"
                  required
                />
              </label>
            </>
          )}

          {activeRole === "staff" && (
            <>
              <label className="lp-label">
                Username
                <input
                  className="lp-input"
                  value={forms.staff.username}
                  onChange={(e) => updateForm("username", e.target.value)}
                  placeholder="Enter Username"
                  autoComplete="username"
                  required
                />
              </label>
              <label className="lp-label">
                Password
                <input
                  className="lp-input"
                  type="password"
                  value={forms.staff.password}
                  onChange={(e) => updateForm("password", e.target.value)}
                  placeholder="Enter Password"
                  autoComplete="current-password"
                  required
                />
              </label>
            </>
          )}

          {error && <p className="lp-error">{error}</p>}

          <button type="submit" className="lp-submit" disabled={loading}>
            {loading ? "Verifying..." : "Continue"}
          </button>
        </form>

        {showBackLink && (
          <Link to="/" className="lp-back">
            ← Back
          </Link>
        )}
      </section>
    </div>
  );
}