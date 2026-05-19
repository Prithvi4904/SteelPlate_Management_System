import React from "react";
import { CanteenShowcase } from "../components/CanteenShowcase";
import { RoleAccessCards } from "../components/RoleAccessCards";
import { roleCards } from "../data/roleCards";

export function HomePage() {
  return (
    <>
      <section className="panel">
        <div className="panel-heading">
          <p className="eyebrow">Access Portals</p>
          <h2>Select one of the three role access paths</h2>
        </div>
        <RoleAccessCards roles={roleCards} />
      </section>
      <CanteenShowcase />
    </>
  );
}
