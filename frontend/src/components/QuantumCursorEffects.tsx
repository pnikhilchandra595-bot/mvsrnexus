"use client";

import { usePathname } from "next/navigation";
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

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

interface DoubleBurst {
  x: number;
  y: number;
  age: number;
  duration: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  duration: number;
}

export function QuantumCursorEffects() {
  const pathname = usePathname();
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
  const [isLight, setIsLight] = useState(false);
  const isLightRef = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      setEnabled(true);
    }

    const syncTheme = () => {
      const root = document.documentElement;
      const light = !root.classList.contains("dark") && !root.classList.contains("navy");
      isLightRef.current = light;
      setIsLight(light);
    };
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  // Scroll-Reveal Choreography across sections
  useEffect(() => {
    if (!enabled) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section"));
    if (sections.length === 0) return;

    const toObserve: HTMLElement[] = [];
    for (const sec of sections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        sec.classList.add("scroll-reveal-pending");
        toObserve.push(sec);
      }
    }

    if (toObserve.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.remove("scroll-reveal-pending");
            entry.target.classList.add("scroll-reveal-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    for (const el of toObserve) observer.observe(el);
    return () => observer.disconnect();
  }, [enabled, pathname]);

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
    const trailPoints: TrailPoint[] = [];
    const doubleBursts: DoubleBurst[] = [];
    const sparks: Spark[] = [];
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

      const primaryRgb = isLightRef.current ? "67, 56, 202" : "255, 255, 255";

      // Radial anchor spokes
      clickCtx.lineWidth = 1.25;
      clickCtx.strokeStyle = `rgba(${primaryRgb}, ${alpha * 0.88})`;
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
        clickCtx.arc(ex, ey, 1.4, 0, Math.PI * 2);
        clickCtx.fillStyle = `rgba(${primaryRgb}, ${alpha * 0.95})`;
        clickCtx.fill();
      }

      // Concentric scalloped silk rings
      const rings = [0.24, 0.48, 0.74, 1.0];
      for (let rIdx = 0; rIdx < rings.length; rIdx++) {
        const ringRatio = rings[rIdx];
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
        clickCtx.lineWidth = rIdx % 2 === 0 ? 1.05 : 0.9;
        clickCtx.strokeStyle = `rgba(${primaryRgb}, ${alpha * (0.82 - rIdx * 0.08) * ringProgress})`;
        clickCtx.stroke();
      }

      // Glowing center knot
      clickCtx.beginPath();
      clickCtx.arc(0, 0, 2.2, 0, Math.PI * 2);
      clickCtx.fillStyle = `rgba(${primaryRgb}, ${alpha})`;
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

      const primaryRgb = isLightRef.current ? "67, 56, 202" : "255, 255, 255";
      const accentRgb = isLightRef.current ? "2, 132, 199" : "34, 211, 238";

      // Silky mouse-sweep trail (fades within 250ms)
      for (let tIdx = trailPoints.length - 1; tIdx >= 0; tIdx--) {
        trailPoints[tIdx].age += dt;
        if (trailPoints[tIdx].age > 250) {
          trailPoints.splice(tIdx, 1);
        }
      }
      if (trailPoints.length > 1) {
        for (let i = 1; i < trailPoints.length; i++) {
          const p0 = trailPoints[i - 1];
          const p1 = trailPoints[i];
          const life = 1 - p1.age / 250;
          if (life <= 0) continue;
          clickCtx.beginPath();
          clickCtx.moveTo(p0.x, p0.y);
          clickCtx.lineTo(p1.x, p1.y);
          clickCtx.strokeStyle = `rgba(${primaryRgb}, ${life * 0.52})`;
          clickCtx.lineWidth = Math.max(0.6, life * 2.1);
          clickCtx.lineCap = "round";
          clickCtx.stroke();
        }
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

      // Double-click quantum interference burst (counter-rotating rings + |0> / |1>)
      for (let d = doubleBursts.length - 1; d >= 0; d--) {
        const db = doubleBursts[d];
        db.age += dt;
        const p = Math.min(1, db.age / db.duration);
        const alpha = 1 - p;
        const r1 = 14 + p * 52;
        const r2 = 10 + p * 38;

        clickCtx.save();
        clickCtx.translate(db.x, db.y);

        clickCtx.save();
        clickCtx.rotate(p * Math.PI * 1.4);
        clickCtx.setLineDash([6, 5]);
        clickCtx.beginPath();
        clickCtx.arc(0, 0, r1, 0, Math.PI * 2);
        clickCtx.strokeStyle = `rgba(${accentRgb}, ${alpha * 0.9})`;
        clickCtx.lineWidth = 1.5;
        clickCtx.stroke();
        clickCtx.restore();

        clickCtx.save();
        clickCtx.rotate(-p * Math.PI * 1.8);
        clickCtx.setLineDash([4, 4]);
        clickCtx.beginPath();
        clickCtx.arc(0, 0, r2, 0, Math.PI * 2);
        clickCtx.strokeStyle = `rgba(${primaryRgb}, ${alpha * 0.85})`;
        clickCtx.lineWidth = 1.3;
        clickCtx.stroke();
        clickCtx.restore();

        clickCtx.font = "600 10px monospace";
        clickCtx.fillStyle = `rgba(${primaryRgb}, ${alpha})`;
        clickCtx.fillText("|0⟩", r1 * 0.72, -r1 * 0.55);
        clickCtx.fillStyle = `rgba(${accentRgb}, ${alpha})`;
        clickCtx.fillText("|1⟩", -r1 * 0.95, r1 * 0.65);

        clickCtx.restore();
        if (db.age >= db.duration) doubleBursts.splice(d, 1);
      }

      // Micro-spark burst on primary buttons
      for (let sp = sparks.length - 1; sp >= 0; sp--) {
        const s = sparks[sp];
        s.age += dt;
        s.x += s.vx * (dt / 16);
        s.y += s.vy * (dt / 16);
        s.vx *= 0.94;
        s.vy *= 0.94;
        const alpha = Math.max(0, 1 - s.age / s.duration);
        clickCtx.beginPath();
        clickCtx.arc(s.x, s.y, 1.8 * alpha + 0.5, 0, Math.PI * 2);
        clickCtx.fillStyle = `rgba(${primaryRgb}, ${alpha})`;
        clickCtx.fill();
        if (s.age >= s.duration) sparks.splice(sp, 1);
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
        const speed = Math.hypot(e.clientX - lastX, e.clientY - lastY);
        if (speed > 2) {
          trailPoints.push({ x: e.clientX, y: e.clientY, age: 0 });
          if (trailPoints.length > 22) trailPoints.shift();
        }
      }

      // Card border spotlight tracking
      const card = (e.target as HTMLElement | null)?.closest?.(".nexus-card") as HTMLElement | null;
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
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
        spokes: 9,
        maxRadius: 38 + Math.random() * 10,
        age: 0,
        duration: 680,
      });

      // Micro-spark burst on primary buttons
      if ((e.target as HTMLElement | null)?.closest?.(".nexus-btn")) {
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.35;
          const speed = 2.2 + Math.random() * 2.2;
          sparks.push({
            x: e.clientX,
            y: e.clientY,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed,
            age: 0,
            duration: 420,
          });
        }
      }

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const angle = dx === 0 && dy === 0 ? -45 : (Math.atan2(dy, dx) * 180) / Math.PI;
      const id = Date.now() + Math.random();
      setBursts((prev) => [...prev.slice(-6), { id, x: e.clientX, y: e.clientY, angle }]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 650);
    };

    const onDoubleClick = (e: MouseEvent) => {
      doubleBursts.push({ x: e.clientX, y: e.clientY, age: 0, duration: 820 });
    };

    const onUp = () => setPressing(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("dblclick", onDoubleClick);
    window.addEventListener("mouseup", onUp);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("dblclick", onDoubleClick);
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
              transform: `translate(-50%, -50%) scale(${pressing ? 0.78 : 1})`,
            }}
          >
            <div
              className="h-6 w-6 rounded-full border opacity-55"
              style={{
                borderColor: pressing ? "var(--accent-copper)" : "var(--accent-helium)",
                boxShadow: pressing ? "0 0 12px var(--accent-copper)" : "0 0 6px var(--accent-helium)",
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
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              className="quantum-arrow-marker"
              style={{
                transform: `translate(-50%, -50%) rotate(${burst.angle}deg)`,
                filter: isLight
                  ? "drop-shadow(0 0 5px rgba(67, 56, 202, 0.45))"
                  : "drop-shadow(0 0 6px rgba(255, 255, 255, 0.85))",
              }}
            >
              <path
                d="M4 12h14M13 6l6 6-6 6"
                stroke={isLight ? "#4338ca" : "#ffffff"}
                strokeWidth="2.5"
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
