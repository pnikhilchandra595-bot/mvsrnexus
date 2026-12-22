"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface BlochSphereProps {
  vector: { x: number; y: number; z: number };
  qubitIndex: number;
}

export function BlochSphere({ vector, qubitIndex }: BlochSphereProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef({ theta: 0.7, phi: 1.05, dragging: false, lastX: 0, lastY: 0 });
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setWebglError(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglError(true);
      return;
    }

    const width = el.clientWidth || 260;
    const height = 220;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);

    // Wireframe sphere + equator ring
    const sphereGeo = new THREE.SphereGeometry(1, 24, 16);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    scene.add(new THREE.Mesh(sphereGeo, wireMat));

    const eqGeo = new THREE.RingGeometry(0.99, 1.01, 48);
    const eqMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
    });
    const eq = new THREE.Mesh(eqGeo, eqMat);
    eq.rotation.x = Math.PI / 2;
    scene.add(eq);

    // Axes lines
    const axisMat = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.5 });
    const makeAxis = (a: THREE.Vector3, b: THREE.Vector3) => {
      const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
      return new THREE.Line(geo, axisMat);
    };
    scene.add(makeAxis(new THREE.Vector3(-1.2, 0, 0), new THREE.Vector3(1.2, 0, 0)));
    scene.add(makeAxis(new THREE.Vector3(0, -1.2, 0), new THREE.Vector3(0, 1.2, 0)));
    scene.add(makeAxis(new THREE.Vector3(0, 0, -1.2), new THREE.Vector3(0, 0, 1.2)));

    // State vector arrow
    const dir = new THREE.Vector3(vector.x, vector.z, vector.y);
    const length = Math.max(0.05, dir.length());
    const arrow = new THREE.ArrowHelper(
      dir.clone().normalize(),
      new THREE.Vector3(0, 0, 0),
      length,
      0xfacc15,
      0.2,
      0.11
    );
    scene.add(arrow);

    let frameId = 0;
    const render = () => {
      if (!orbitRef.current.dragging) {
        orbitRef.current.theta += 0.003;
      }
      const r = 2.7;
      const { theta, phi } = orbitRef.current;
      camera.position.x = r * Math.sin(phi) * Math.cos(theta);
      camera.position.y = r * Math.cos(phi);
      camera.position.z = r * Math.sin(phi) * Math.sin(theta);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(frameId);
      renderer.dispose();
    };
  }, [vector.x, vector.y, vector.z]);

  return (
    <div
      className="rounded-lg border p-3"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-surface)",
      }}
    >
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-semibold">Bloch Sphere — q{qubitIndex} (Drag to rotate)</span>
        <span className="font-code" style={{ color: "var(--text-muted)" }}>
          ({vector.x.toFixed(2)}, {vector.y.toFixed(2)}, {vector.z.toFixed(2)})
        </span>
      </div>

      {webglError ? (
        <div
          className="flex h-[220px] flex-col items-center justify-center rounded border text-xs"
          style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
        >
          <p className="font-code">x = {vector.x.toFixed(3)}</p>
          <p className="font-code">y = {vector.y.toFixed(3)}</p>
          <p className="font-code">z = {vector.z.toFixed(3)}</p>
          <p className="mt-2">Flat projection (reduced-motion / no WebGL)</p>
        </div>
      ) : (
        <div
          ref={containerRef}
          onPointerDown={(e) => {
            orbitRef.current.dragging = true;
            orbitRef.current.lastX = e.clientX;
            orbitRef.current.lastY = e.clientY;
          }}
          onPointerMove={(e) => {
            if (!orbitRef.current.dragging) return;
            const dx = e.clientX - orbitRef.current.lastX;
            const dy = e.clientY - orbitRef.current.lastY;
            orbitRef.current.lastX = e.clientX;
            orbitRef.current.lastY = e.clientY;
            orbitRef.current.theta += dx * 0.012;
            orbitRef.current.phi = Math.max(0.25, Math.min(2.85, orbitRef.current.phi - dy * 0.012));
          }}
          onPointerUp={() => {
            orbitRef.current.dragging = false;
          }}
          onPointerLeave={() => {
            orbitRef.current.dragging = false;
          }}
          className="h-[220px] w-full cursor-grab overflow-hidden rounded active:cursor-grabbing"
          aria-label={`Interactive 3D Bloch sphere for qubit ${qubitIndex}`}
        />
      )}
    </div>
  );
}
