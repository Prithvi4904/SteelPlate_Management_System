import React from "react";

export function QrPreview({ title, text, caption }) {
  if (!text) {
    return null;
  }

  const src = `https://quickchart.io/qr?text=${encodeURIComponent(text)}&size=220`;

  return (
    <article className="panel qr-panel">
      <div className="panel-heading">
        <p className="eyebrow">QR Access</p>
        <h2>{title}</h2>
      </div>
      <img className="qr-image" src={src} alt={title} />
      {caption && <p className="hero-copy">{caption}</p>}
      <p className="qr-text">{text}</p>
    </article>
  );
}
