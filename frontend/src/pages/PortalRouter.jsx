import React from "react";
import { Navigate } from "react-router-dom";
import { EmployeePortal } from "./EmployeePortal";
import { HrPortal } from "./HrPortal";
import { StaffPortal } from "./StaffPortal";
import { VisitorPortal } from "./VisitorPortal";

export function PortalRouter(props) {
  const { session } = props;

  if (!session?.user) {
    return <Navigate to="/" replace />;
  }

  if (session.user.role === "employee") {
    return <EmployeePortal {...props} user={session.user} />;
  }

  if (session.user.role === "visitor") {
    return <VisitorPortal {...props} user={session.user} />;
  }

  if (session.user.role === "staff") {
    return <StaffPortal {...props} user={session.user} />;
  }

  if (session.user.role === "hr") {
    return <HrPortal {...props} user={session.user} />;
  }

  return <Navigate to="/" replace />;
}