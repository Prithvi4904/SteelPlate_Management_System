import React from "react";

const highlights = [
  {
    title: "Hygienic Dining Environment",
    description: "Spacious seating, clear circulation, and a clean service zone help maintain an orderly and hygienic meal experience for employees and guests."
  },
  {
    title: "Disciplined Operations",
    description: "The layout supports smooth serving movement, queue handling, and controlled token-based distribution for high-volume canteen operations."
  },
  {
    title: "Generous And Well-Mannered Ambience",
    description: "The canteen atmosphere reflects a welcoming workplace culture with comfortable seating, respectful service, and an employee-friendly dining environment."
  }
];

const images = [
  {
    src: "/branding/WhatsApp Image 2026-04-21 at 3.40.32 PM.jpeg",
    alt: "Employees dining in the canteen",
    className: "canteen-image portrait-view"
  },
  {
    src: "/branding/WhatsApp Image 2026-04-21 at 3.40.33 PM.jpeg",
    alt: "Clean and open canteen space",
    className: "canteen-image portrait-view lower-focus-view"
  }
];

export function CanteenShowcase() {
  return (
    <section className="panel">
      <div className="panel-heading">
        <p className="eyebrow">Canteen Environment</p>
        <h2>Designed around hygiene, smooth operations, and a respectful dining ambience</h2>
      </div>
      <div className="canteen-showcase">
        <div className="canteen-gallery">
          {images.map((image) => (
            <div key={image.src} className="canteen-image-frame tall-frame">
              <img src={image.src} alt={image.alt} className={image.className} />
            </div>
          ))}
        </div>
        <div className="canteen-copy">
          {highlights.map((item) => (
            <article key={item.title} className="canteen-point">
              <strong>{item.title}</strong>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
