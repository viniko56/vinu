export function StarkSpiderCrestIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Outer Iron Man Arc Reactor Hexagon Frame */}
      <polygon
        points="32,4 56,18 56,46 32,60 8,46 8,18"
        stroke="var(--suit-secondary)"
        strokeWidth="2.2"
        fill="var(--suit-glow-soft)"
      />
      {/* Inner Inverted Arc Triangle */}
      <polygon
        points="16,20 48,20 32,50"
        stroke="var(--suit-accent)"
        strokeWidth="1.8"
        fill="rgba(0, 240, 255, 0.08)"
      />
      {/* Iconic Spider Silhouette Centered Over Reactor */}
      <ellipse cx="32" cy="31" rx="4.2" ry="6.2" fill="var(--suit-primary)" />
      <circle cx="32" cy="23.5" r="2.6" fill="var(--suit-primary)" />
      {/* 4 Upper & Lower Angular Spider Legs */}
      <polyline points="28,28 21,21 15,14" stroke="var(--suit-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="36,28 43,21 49,14" stroke="var(--suit-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="28,31 19,29 13,25" stroke="var(--suit-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="36,31 45,29 51,25" stroke="var(--suit-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="28,34 20,39 14,47" stroke="var(--suit-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="36,34 44,39 50,47" stroke="var(--suit-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="29,37 25,45 23,53" stroke="var(--suit-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="35,37 39,45 41,53" stroke="var(--suit-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SpiderWebRadialOverlay({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 360"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Radial spokes */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1="180"
            y1="180"
            x2={180 + Math.cos(rad) * 175}
            y2={180 + Math.sin(rad) * 175}
            stroke="currentColor"
            strokeWidth="0.8"
          />
        );
      })}
      {/* Concentric scalloped web rings */}
      {[42, 82, 126, 168].map((r) => (
        <circle
          key={r}
          cx="180"
          cy="180"
          r={r}
          stroke="currentColor"
          strokeWidth="0.75"
          strokeDasharray="10 5"
        />
      ))}
    </svg>
  );
}
