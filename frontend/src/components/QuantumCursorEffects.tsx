"use client";

import { useEffect, useRef, useState } from "react";

interface ClickBurst {
  id: number;
  x: number;
  y: number;
  angle: number;
}

interface WebNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

export function QuantumCursorEffects() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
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
    if (reduced) return;
    setEnabled(true);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    let animId = 0;

    const nodes: WebNode[] = [];
    const shockwaves: Shockwave[] = [];
    const pointer = { x: -9999, y: -9999 };
    let lastX = 0;
    let lastY = 0;

    const resize = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (nodes.length === 0) {
        const count = Math.min(65, Math.max(28, Math.floor((canvas.width * canvas.height) / 28000)));
        for (let i = 0; i < count; i++) {
          nodes.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.45,
            vy: (Math.random() - 0.5) * 0.45,
          });
        }
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const renderWeb = () => {
      if (canvas && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Update & draw nodes
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
          if (n.y < 0 || n.y > canvas.height) n.vy *= -1;

          // Subtle pull toward cursor
          const dxP = pointer.x - n.x;
          const dyP = pointer.y - n.y;
          const distP = Math.hypot(dxP, dyP);
          if (distP < 180 && distP > 1) {
            n.x += (dxP / distP) * 0.35;
            n.y += (dyP / distP) * 0.35;
          }

          ctx.beginPath();
          ctx.arc(n.x, n.y, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(34, 211, 238, 0.45)";
          ctx.fill();
        }

        // Spider-web filaments between nearby nodes
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
            if (d < 135) {
              ctx.beginPath();
              ctx.moveTo(nodes[i].x, nodes[i].y);
              ctx.lineTo(nodes[j].x, nodes[j].y);
              ctx.strokeStyle = `rgba(192, 132, 252, ${(1 - d / 135) * 0.22})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }

          // Connect web filaments to cursor
          const dc = Math.hypot(nodes[i].x - pointer.x, nodes[i].y - pointer.y);
          if (dc < 175) {
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - dc / 175) * 0.42})`;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
        }

        // Expanding spider-web shockwaves on click
        for (let s = shockwaves.length - 1; s >= 0; s--) {
          const sw = shockwaves[s];
          sw.radius += 5.5;
          sw.alpha *= 0.93;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(250, 204, 21, ${sw.alpha})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Push nodes gently outward on shockwave front
          for (const n of nodes) {
            const dx = n.x - sw.x;
            const dy = n.y - sw.y;
            const dist = Math.hypot(dx, dy);
            if (Math.abs(dist - sw.radius) < 18 && dist > 1) {
              n.x += (dx / dist) * 1.4;
              n.y += (dy / dist) * 1.4;
            }
          }

          if (sw.alpha < 0.03) shockwaves.splice(s, 1);
        }
      }
      animId = requestAnimationFrame(renderWeb);
    };
    renderWeb();

    const onMove = (e: MouseEvent) => {
      lastX = pointer.x === -9999 ? e.clientX : lastX;
      lastY = pointer.y === -9999 ? e.clientY : lastY;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!coarse) {
        setCursor({ x: e.clientX, y: e.clientY, visible: true });
      }
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
      setCursor((c) => ({ ...c, visible: false }));
    };

    const onDown = (e: MouseEvent) => {
      setPressing(true);
      shockwaves.push({ x: e.clientX, y: e.clientY, radius: 6, alpha: 0.85 });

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
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-0 opacity-70"
        aria-hidden="true"
      />

      <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" aria-hidden="true">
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
              className="h-7 w-7 rounded-full border opacity-65"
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

        {bursts.map((burst) => (
          <div key={burst.id} className="fixed" style={{ left: burst.x, top: burst.y }}>
            <span className="quantum-click-ring" style={{ borderColor: "var(--accent-helium)" }} />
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
    </>
  );
}
