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

interface ClickWeb {
  x: number;
  y: number;
  rotation: number;
  spokes: number;
  maxRadius: number;
  age: number;
  duration: number;
}

export function QuantumCursorEffects() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clickCanvasRef = useRef<HTMLCanvasElement>(null);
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
    if (!reduced) {
      setEnabled(true);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const clickCanvas = clickCanvasRef.current;
    if (!canvas || !clickCanvas) return;
    const ctx = canvas.getContext("2d");
    const clickCtx = clickCanvas.getContext("2d");
    if (!ctx || !clickCtx) return;

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    let animId = 0;

    const nodes: WebNode[] = [];
    const shockwaves: Shockwave[] = [];
    const clickWebs: ClickWeb[] = [];
    const pointer = { x: -9999, y: -9999 };
    let lastX = 0;
    let lastY = 0;
    let lastTime = performance.now();

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      clickCanvas.width = window.innerWidth;
      clickCanvas.height = window.innerHeight;
      if (nodes.length === 0) {
        const count = Math.min(75, Math.max(32, Math.floor((canvas.width * canvas.height) / 22000)));
        for (let i = 0; i < count; i++) {
          nodes.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.55,
            vy: (Math.random() - 0.5) * 0.55,
          });
        }
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const drawClickWeb = (web: ClickWeb) => {
      const t = Math.min(1, web.age / web.duration);
      // Fast weave-out, smooth fade
      const easeOut = 1 - Math.pow(1 - Math.min(1, t * 1.65), 3);
      const alpha = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8);
      const currentRadius = web.maxRadius * easeOut;
      if (currentRadius <= 2 || alpha <= 0.01) return;

      clickCtx.save();
      clickCtx.translate(web.x, web.y);
      clickCtx.rotate(web.rotation);

      const step = (Math.PI * 2) / web.spokes;

      // Radial anchor spokes
      clickCtx.lineWidth = 1.25;
      clickCtx.strokeStyle = `rgba(34, 211, 238, ${alpha * 0.82})`;
      for (let i = 0; i < web.spokes; i++) {
        const angle = i * step;
        const ex = Math.cos(angle) * currentRadius;
        const ey = Math.sin(angle) * currentRadius;
        clickCtx.beginPath();
        clickCtx.moveTo(0, 0);
        clickCtx.lineTo(ex, ey);
        clickCtx.stroke();

        // Outer tip anchor node
        clickCtx.beginPath();
        clickCtx.arc(ex, ey, 1.8, 0, Math.PI * 2);
        clickCtx.fillStyle = `rgba(250, 204, 21, ${alpha * 0.9})`;
        clickCtx.fill();
      }

      // Concentric scalloped silk rings
      const rings = [0.22, 0.42, 0.62, 0.82, 1.0];
      for (let rIdx = 0; rIdx < rings.length; rIdx++) {
        const ringRatio = rings[rIdx];
        // Progressive ring reveal from center outward
        const ringProgress = Math.min(1, Math.max(0, (easeOut - ringRatio * 0.25) / 0.75));
        if (ringProgress <= 0) continue;

        const r = currentRadius * ringRatio;
        clickCtx.beginPath();
        for (let i = 0; i < web.spokes; i++) {
          const a0 = i * step;
          const a1 = (i + 1) * step;
          const midA = (a0 + a1) / 2;
          const x0 = Math.cos(a0) * r;
          const y0 = Math.sin(a0) * r;
          const x1 = Math.cos(a1) * r;
          const y1 = Math.sin(a1) * r;
          const sag = r * 0.86;
          const cx = Math.cos(midA) * sag;
          const cy = Math.sin(midA) * sag;

          if (i === 0) clickCtx.moveTo(x0, y0);
          clickCtx.quadraticCurveTo(cx, cy, x1, y1);
        }
        clickCtx.closePath();
        clickCtx.lineWidth = rIdx % 2 === 0 ? 1.15 : 0.95;
        clickCtx.strokeStyle =
          rIdx % 2 === 0
            ? `rgba(192, 132, 252, ${alpha * 0.78 * ringProgress})`
            : `rgba(34, 211, 238, ${alpha * 0.68 * ringProgress})`;
        clickCtx.stroke();
      }

      // Glowing center knot
      clickCtx.beginPath();
      clickCtx.arc(0, 0, 2.8, 0, Math.PI * 2);
      clickCtx.fillStyle = `rgba(250, 204, 21, ${alpha})`;
      clickCtx.fill();

      clickCtx.restore();
    };

    const renderWeb = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      clickCtx.clearRect(0, 0, clickCanvas.width, clickCanvas.height);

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
        if (distP < 190 && distP > 1) {
          n.x += (dxP / distP) * 0.45;
          n.y += (dyP / distP) * 0.45;
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(34, 211, 238, 0.55)";
        ctx.fill();
      }

      // Spider-web filaments between nearby nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (d < 145) {
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = `rgba(192, 132, 252, ${(1 - d / 145) * 0.34})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // Connect spider-web filaments directly to cursor
        const dc = Math.hypot(nodes[i].x - pointer.x, nodes[i].y - pointer.y);
        if (dc < 190) {
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - dc / 190) * 0.6})`;
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }
      }

      // Expanding spider-web shockwaves on click
      for (let s = shockwaves.length - 1; s >= 0; s--) {
        const sw = shockwaves[s];
        sw.radius += 6;
        sw.alpha *= 0.93;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(250, 204, 21, ${sw.alpha})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Push nodes gently outward on shockwave front
        for (const n of nodes) {
          const dx = n.x - sw.x;
          const dy = n.y - sw.y;
          const dist = Math.hypot(dx, dy);
          if (Math.abs(dist - sw.radius) < 20 && dist > 1) {
            n.x += (dx / dist) * 1.6;
            n.y += (dy / dist) * 1.6;
          }
        }

        if (sw.alpha < 0.03) shockwaves.splice(s, 1);
      }

      // Draw click-woven radial spider webs on top layer
      for (let w = clickWebs.length - 1; w >= 0; w--) {
        const web = clickWebs[w];
        web.age += dt;
        drawClickWeb(web);
        if (web.age >= web.duration) {
          clickWebs.splice(w, 1);
        }
      }

      animId = requestAnimationFrame(renderWeb);
    };
    animId = requestAnimationFrame(renderWeb);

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
      shockwaves.push({ x: e.clientX, y: e.clientY, radius: 6, alpha: 0.9 });
      clickWebs.push({
        x: e.clientX,
        y: e.clientY,
        rotation: Math.random() * Math.PI * 0.5,
        spokes: 10,
        maxRadius: 105 + Math.random() * 25,
        age: 0,
        duration: 780,
      });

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
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[5] opacity-85"
        aria-hidden="true"
      />
      <canvas
        ref={clickCanvasRef}
        className="pointer-events-none fixed inset-0 z-[88]"
        aria-hidden="true"
      />

      <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" aria-hidden="true">
        {cursor.visible && (
          <div
            className="fixed -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
            style={{
              left: cursor.x,
              top: cursor.y,
              transform: `translate(-50%, -50%) scale(${pressing ? 0.82 : 1}) rotate(${pressing ? 22 : 0}deg)`,
            }}
          >
            <svg
              width="38"
              height="38"
              viewBox="0 0 40 40"
              fill="none"
              style={{
                filter: pressing
                  ? "drop-shadow(0 0 8px var(--accent-copper))"
                  : "drop-shadow(0 0 5px var(--accent-helium))",
              }}
            >
              {/* 8 radial spider-web spokes */}
              <path
                d="M20 3V37M3 20H37M8 8L32 32M32 8L8 32"
                stroke={pressing ? "var(--accent-copper)" : "var(--accent-helium)"}
                strokeWidth="1.15"
                strokeOpacity="0.85"
                strokeLinecap="round"
              />
              {/* Outer scalloped silk ring */}
              <path
                d="M34 20 Q28 24 30 30 Q24 28 20 34 Q16 28 10 30 Q12 24 6 20 Q12 16 10 10 Q16 12 20 6 Q24 12 30 10 Q28 16 34 20 Z"
                stroke={pressing ? "var(--accent-brass)" : "var(--accent-copper)"}
                strokeWidth="1.1"
                strokeOpacity="0.8"
              />
              {/* Inner scalloped silk ring */}
              <path
                d="M27 20 Q24 22 25 25 Q22 24 20 27 Q18 24 15 25 Q16 22 13 20 Q16 18 15 15 Q18 16 20 13 Q22 16 25 15 Q24 18 27 20 Z"
                stroke="var(--accent-helium)"
                strokeWidth="1"
                strokeOpacity="0.85"
              />
              {/* Center node */}
              <circle cx="20" cy="20" r="2.2" fill="var(--accent-brass)" />
            </svg>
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
