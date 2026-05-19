import React from "react";
import { RoleAccessCards } from "../components/RoleAccessCards";
import { roleCards } from "../data/roleCards";

export function AccessPage() {
  return (
    <section className="panel" style={{ marginTop: '0' }}>
      <div className="panel-heading">
        <p className="eyebrow">Identity Verification</p>
        <h2>Choose Your Access Portal</h2>
        <p className="hero-copy">Select your role to continue to the secure login desk.</p>
      </div>
      <RoleAccessCards roles={roleCards} />
      
      <div style={{ marginTop: '40px', textAlign: 'center' }}>
        <p className="hero-copy" style={{ fontSize: '0.9rem' }}>
          Authorized Personnel Only. All access is logged for audit purposes.
        </p>
      </div>
    </section>
  );
}
