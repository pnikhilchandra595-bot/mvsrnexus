"use client";

import { useEffect, useState } from "react";

export function HeroOrbitalHalo() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 14;
      const ny = (e.clientY / window.innerHeight - 0.5) * -14;
      setTilt({ x: ny, y: nx });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -left-24 -top-16 z-0 h-[420px] w-[420px] opacity-35 sm:h-[520px] sm:w-[520px]"
      style={{
        transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: "transform 180ms ease-out",
      }}
    >
      <svg viewBox="0 0 400 400" className="h-full w-full" fill="none">
        <g className="orbital-spin" style={{ transformOrigin: "200px 200px" }}>
          <circle
            cx="200"
            cy="200"
            r="175"
            stroke="var(--accent-helium)"
            strokeWidth="0.9"
            strokeDasharray="6 10"
            strokeOpacity="0.65"
          />
          <ellipse
            cx="200"
            cy="200"
            rx="175"
            ry="68"
            stroke="var(--accent-plum)"
            strokeWidth="0.85"
            strokeDasharray="4 8"
            strokeOpacity="0.6"
          />
        </g>
        <g className="orbital-spin-reverse" style={{ transformOrigin: "200px 200px" }}>
          <ellipse
            cx="200"
            cy="200"
            rx="68"
            ry="175"
            stroke="var(--accent-helium)"
            strokeWidth="0.85"
            strokeDasharray="3 9"
            strokeOpacity="0.55"
          />
          <circle
            cx="200"
            cy="200"
            r="118"
            stroke="var(--accent-brass)"
            strokeWidth="0.8"
            strokeDasharray="2 12"
            strokeOpacity="0.45"
          />
        </g>
      </svg>
    </div>
  );
}
