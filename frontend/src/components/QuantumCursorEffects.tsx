"use client";

import { useEffect, useState } from "react";

interface ClickBurst {
  id: number;
  x: number;
  y: number;
  angle: number;
}

export function QuantumCursorEffects() {
  const [enabled, setEnabled] = useState(false);
  const [cursor, setCursor] = useState<{ x: number; y: number; visible: boolean }>({
    x: -100,
    y: -100,
    visible: false,
  });
  const [bursts, setBursts] = useState<ClickBurst[]>([]);
  const [pressing, setPressing] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduced || coarse) return;
    setEnabled(true);

    let lastX = 0;
    let lastY = 0;

    const onMove = (e: MouseEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      setCursor({ x: e.clientX, y: e.clientY, visible: true });
    };

    const onLeave = () => {
      setCursor((c) => ({ ...c, visible: false }));
    };

    const onDown = (e: MouseEvent) => {
      setPressing(true);
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const angle = dx === 0 && dy === 0 ? -45 : (Math.atan2(dy, dx) * 180) / Math.PI;
      const id = Date.now() + Math.random();
      setBursts((prev) => [...prev.slice(-6), { id, x: e.clientX, y: e.clientY, angle }]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 650);
    };

    const onUp = () => setPressing(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" aria-hidden="true">
      {/* Subtle quantum reticle following pointer */}
      {cursor.visible && (
        <div
          className="fixed -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
          style={{
            left: cursor.x,
            top: cursor.y,
            transform: `translate(-50%, -50%) scale(${pressing ? 0.78 : 1})`,
          }}
        >
          <div
            className="h-7 w-7 rounded-full border opacity-60"
            style={{
              borderColor: pressing ? "var(--accent-copper)" : "var(--accent-helium)",
              boxShadow: pressing ? "0 0 14px var(--accent-copper)" : "0 0 8px var(--accent-helium)",
            }}
          />
          <div
            className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ backgroundColor: "var(--accent-brass)" }}
          />
        </div>
      )}

      {/* Click ripple + animated directional arrow marker */}
      {bursts.map((burst) => (
        <div
          key={burst.id}
          className="fixed"
          style={{ left: burst.x, top: burst.y }}
        >
          <span
            className="quantum-click-ring"
            style={{ borderColor: "var(--accent-helium)" }}
          />
          <span
            className="quantum-click-ring quantum-click-ring-delayed"
            style={{ borderColor: "var(--accent-copper)" }}
          />
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className="quantum-arrow-marker"
            style={{
              transform: `translate(-50%, -50%) rotate(${burst.angle}deg)`,
            }}
          >
            <path
              d="M5 12h13M13 6l6 6-6 6"
              stroke="var(--accent-brass)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}
