import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

/**
 * SplashPage component for the SteelPlate Canteen Management System.
 * Refined with integrated card layout, brightened industrial aesthetics, 
 * and responsive scaling.
 */
export function SplashPage() {
  const navigate = useNavigate();

  useEffect(() => {
    document.body.classList.add("no-scroll");
    return () => document.body.classList.remove("no-scroll");
  }, []);

  return (
    <div className="splash-container lovable-style">
      {/* Background ambient glows handled in CSS */}
      
      <div className="lovable-outer-card">
        {/* Top Header */}
        <div className="lovable-top-header">
          <span className="blue-dot"></span>
          TATA STEEL COLORS
        </div>

        {/* Pill Marquee with cyan accents */}
        <div className="lovable-marquee-pill">
          <div className="marquee-track">
            <span>SECURE ACCESS • AUTOMATED SUBSIDY • TATA STEEL COLORS • </span>
            <span>SECURE ACCESS • AUTOMATED SUBSIDY • TATA STEEL COLORS • </span>
            <span>SECURE ACCESS • AUTOMATED SUBSIDY • TATA STEEL COLORS • </span>
            <span>SECURE ACCESS • AUTOMATED SUBSIDY • TATA STEEL COLORS • </span>
          </div>
        </div>

        {/* Inner Content Area */}
        <div className="lovable-inner-content">
          {/* Left Column: Branding & Features */}
          <div className="lovable-left-col">
            <p className="lovable-eyebrow">TATA STEEL COLORS HOSPITALITY</p>
            <h1 className="lovable-title">
              SteelPlate
              <span className="lovable-subtitle">Canteen Management System</span>
            </h1>

            <div className="lovable-features-grid">
              <div className="lovable-feature-card">
                <strong>01. Smart Allocation</strong>
                <p>Role-based pricing with instant subsidy applied at checkout.</p>
              </div>
              <div className="lovable-feature-card">
                <strong>02. Live Audit Desk</strong>
                <p>Token verification & real-time audit-ready financial reports.</p>
              </div>
            </div>

            <div className="lovable-quotes">
              <p>"Business need not be built at the expense of others." — J.N. Tata</p>
              <p>"Serving those who build the nation with precision and care." — Tata Steel Colors</p>
            </div>

            <button className="lovable-btn" onClick={() => navigate("/access")}>
              Access Portal System <span>&rarr;</span>
            </button>
            <div className="lovable-btn-subtext" style={{ visibility: 'hidden' }}>&nbsp;</div>
          </div>

          {/* Right Column: Visual Showcase */}
          <div className="lovable-right-col">
            <div className="lovable-right-header">
              TATA STEEL COLORS <span className="blue-dot right"></span>
            </div>
            <div className="lovable-img-wrapper">
              <img 
                src="/branding/Gemini_Generated_Image_qpfkzuqpfkzuqpfk.png" 
                alt="Tata Steel Colors Industrial Process" 
                className="lovable-img"
              />
            </div>
            <div className="lovable-right-footer">
              <strong>Canteen Division</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="lovable-page-footer">
        © 2026 TATA STEEL COLORS • INDUSTRIAL HOSPITALITY SOLUTIONS
      </div>
    </div>
  );
}
