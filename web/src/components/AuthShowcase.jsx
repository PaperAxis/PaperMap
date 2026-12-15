// Copyright (c) 2026 PaperAxis. All rights reserved.

// Brand panel beside the sign-in and sign-up forms. The scene is the product
// in one look: a map illustration (streets, blocks), a route drawing itself and
// people moving along it, i.e. live location sharing. Not the Axis Grid: these
// lines are map streets and do not sit on the page columns.
// Looping motion is a deliberate exception to the PaperAxis motion rule
// (docs/DESIGN_SYSTEM.md, "Giriş ekranı"). CSS only; prefers-reduced-motion
// stops it. Decorative: hidden from assistive technology, the text carries the message.

const STREETS_V = [50, 100, 150, 200, 250, 300, 350];
const STREETS_H = [60, 120, 180, 240];

// One route through the grid; the pins travel along the same path.
const ROUTE = 'M 50 240 L 50 180 L 150 180 L 150 120 L 250 120 L 250 60 L 350 60';
const ROUTE_B = 'M 350 240 L 300 240 L 300 180 L 200 180 L 200 120';

export default function AuthShowcase() {
  return (
    <aside className="auth-showcase">
      <svg
        className="auth-scene"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
      >
        <g className="scene-grid">
          {STREETS_V.map((x) => (
            <line key={`v${x}`} x1={x} y1="0" x2={x} y2="300" />
          ))}
          {STREETS_H.map((y) => (
            <line key={`h${y}`} x1="0" y1={y} x2="400" y2={y} />
          ))}
        </g>
        <g className="scene-blocks">
          <rect x="104" y="64" width="42" height="52" />
          <rect x="254" y="124" width="42" height="52" />
          <rect x="154" y="184" width="42" height="52" />
        </g>
        <path className="scene-route" d={ROUTE} pathLength="1" />
        <path className="scene-route scene-route-b" d={ROUTE_B} pathLength="1" />
        <g className="scene-dest">
          <circle cx="350" cy="60" r="5" />
          <circle cx="350" cy="60" r="1.8" />
        </g>
        <g className="scene-pin scene-pin-a" style={{ offsetPath: `path('${ROUTE}')` }}>
          <circle r="6" />
          <circle r="2.5" className="scene-pin-core" />
        </g>
        <g className="scene-pin scene-pin-b" style={{ offsetPath: `path('${ROUTE_B}')` }}>
          <circle r="5.5" />
          <circle r="2" className="scene-pin-core" />
        </g>
      </svg>

      <div className="auth-showcase-text">
        <p className="auth-showcase-title">Sevdiklerin, haritada yanında.</p>
        <p className="auth-showcase-lead">
          Ailenle ve arkadaşlarınla konumunu canlı paylaş. Ne zaman ve kiminle paylaşacağına
          sen karar verirsin.
        </p>
      </div>
    </aside>
  );
}
