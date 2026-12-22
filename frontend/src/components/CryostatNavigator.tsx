"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { RESEARCH_VERTICALS } from "@/lib/data/curriculum";

export function CryostatNavigator() {
  const [selectedId, setSelectedId] = useState(RESEARCH_VERTICALS[0].id);
  const [reducedMotion, setReducedMotion] = useState(false);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const selectedIndex = Math.max(
    0,
    RESEARCH_VERTICALS.findIndex((v) => v.id === selectedId)
  );
  const active = RESEARCH_VERTICALS[selectedIndex] ?? RESEARCH_VERTICALS[0];

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setReducedMotion(true);
      return;
    }

    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setReducedMotion(true);
      return;
    }

    const width = host.clientWidth || 320;
    const height = 240;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 1.3, 4.4);
    camera.lookAt(0, -0.1, 0);

    const group = new THREE.Group();
    scene.add(group);

    // Central cryostat support rods
    const rodGeo = new THREE.CylinderGeometry(0.03, 0.03, 2.3, 8);
    const rodMat = new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 });
    for (const [rx, rz] of [
      [-0.65, 0],
      [0.65, 0],
      [0, -0.65],
      [0, 0.65],
    ]) {
      const rod = new THREE.Mesh(rodGeo, rodMat);
      rod.position.set(rx, 0, rz);
      group.add(rod);
    }

    // 4 Cryostat plates (50 K, 4 K, 0.8 K, 15 mK)
    const radii = [1.25, 1.05, 0.86, 0.68];
    const yPositions = [0.9, 0.3, -0.3, -0.9];

    radii.forEach((radius, idx) => {
      const isSelected = idx === selectedIndex;
      const plateGeo = new THREE.CylinderGeometry(radius, radius, 0.1, 36);
      const plateMat = new THREE.MeshBasicMaterial({
        color: isSelected ? 0xfacc15 : 0x22d3ee,
        transparent: true,
        opacity: isSelected ? 0.88 : 0.25,
      });
      const plate = new THREE.Mesh(plateGeo, plateMat);
      plate.position.y = yPositions[idx];
      group.add(plate);

      const ringGeo = new THREE.TorusGeometry(radius + 0.03, 0.015, 8, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: isSelected ? 0x7c3aed : 0x94a3b8,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = yPositions[idx];
      group.add(ring);
    });

    let frameId = 0;
    const animate = () => {
      group.rotation.y += 0.005;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      renderer.dispose();
    };
  }, [selectedIndex]);

  return (
    <div
      className="grid gap-6 rounded-lg border p-5 lg:grid-cols-12"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-surface)",
      }}
    >
      {/* 3D Cryostat Visual + Plate Tabs */}
      <div className="space-y-4 lg:col-span-5">
        {!reducedMotion && (
          <div
            ref={canvasHostRef}
            className="h-[240px] w-full overflow-hidden rounded-lg border"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
            aria-hidden="true"
          />
        )}

        <div className="flex flex-col items-center gap-2" role="tablist" aria-label="Cryostat stages">
          {RESEARCH_VERTICALS.map((vertical, idx) => {
            const isSelected = vertical.id === active.id;
            const widthClass =
              idx === 0 ? "w-full" : idx === 1 ? "w-11/12" : idx === 2 ? "w-10/12" : "w-9/12";

            return (
              <button
                key={vertical.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedId(vertical.id)}
                className={`${widthClass} flex items-center justify-between rounded border px-4 py-2.5 text-left transition-colors`}
                style={{
                  borderColor: isSelected ? "var(--accent-copper)" : "var(--border-strong)",
                  backgroundColor: isSelected ? "var(--bg-elevated)" : "var(--bg-frost)",
                  borderLeftWidth: isSelected ? "4px" : "1px",
                }}
              >
                <div>
                  <span className="font-code text-xs font-semibold" style={{ color: "var(--accent-helium)" }}>
                    {vertical.plate}
                  </span>
                  <p className="text-sm font-semibold">{vertical.title}</p>
                </div>
                <span className="font-code text-xs" style={{ color: "var(--text-muted)" }}>
                  {vertical.temp}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected vertical details */}
      <div
        className="flex flex-col justify-between rounded-lg border p-6 lg:col-span-7"
        role="tabpanel"
        style={{
          borderColor: "var(--border-subtle)",
          backgroundColor: "var(--bg-elevated)",
        }}
      >
        <div>
          <div className="flex items-center justify-between">
            <span className="font-code text-xs font-semibold" style={{ color: "var(--accent-helium)" }}>
              {active.plate} ({active.temp})
            </span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {active.lead}
            </span>
          </div>

          <h3 className="mt-2 text-2xl font-semibold">{active.title}</h3>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {active.summary}
          </p>

          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              Active Projects
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm">
              {active.projects.map((proj) => (
                <li key={proj}>{proj}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6">
          <Link
            href={`/research#${active.id}`}
            className="inline-block text-sm font-semibold underline underline-offset-4"
            style={{ color: "var(--accent-plum)" }}
          >
            Open {active.title} vertical →
          </Link>
        </div>
      </div>
    </div>
  );
}
