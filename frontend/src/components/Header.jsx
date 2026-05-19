import React from "react";

export function Header() {
  return (
    <header className="hero-header">
      <div className="brand-lockup">
        <img src="/branding/images.png" alt="Tata Steel Colors" className="brand-logo" />
        <div>
          <p className="eyebrow">Tata Steel Colors</p>
          <h1>SteelPlate - Smart Canteen, Smarter Workforce</h1>
          <p className="hero-copy">
            <marquee behavior="scroll" direction="left">
              Live meal booking updates, smooth token access, and faster canteen coordination across every shift.
            </marquee>
          </p>
          <p className="hero-copy">
            Smart meal booking for employees, visitors, canteen staff, and HR with booking windows,
            digital tokens, review tracking, and scalable workflows.
          </p>
        </div>
      </div>
      <div className="hero-art">
        <img src="/branding/oar2.jpg" alt="Tata Steel Colors process visual" />
      </div>
    </header>
  );
}
