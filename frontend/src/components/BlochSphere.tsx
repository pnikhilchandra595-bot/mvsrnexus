"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface BlochSphereProps {
  vector: { x: number; y: number; z: number };
  qubitIndex: number;
}

export function BlochSphere({ vector, qubitIndex }: BlochSphereProps) {
  const containerRef = useRef<HTMLDivElement>(null);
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

    const width = el.clientWidth || 220;
    const height = 200;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(2.1, 1.4, 2.3);
    camera.lookAt(0, 0, 0);

    // Wireframe sphere
    const sphereGeo = new THREE.SphereGeometry(1, 20, 14);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x2f6f95,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const sphere = new THREE.Mesh(sphereGeo, wireMat);
    scene.add(sphere);

    // Axes lines (X, Y, Z)
    const axisMat = new THREE.LineBasicMaterial({ color: 0x6b2d5c, transparent: true, opacity: 0.45 });
    const makeAxis = (a: THREE.Vector3, b: THREE.Vector3) => {
      const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
      return new THREE.Line(geo, axisMat);
    };
    scene.add(makeAxis(new THREE.Vector3(-1.15, 0, 0), new THREE.Vector3(1.15, 0, 0)));
    scene.add(makeAxis(new THREE.Vector3(0, -1.15, 0), new THREE.Vector3(0, 1.15, 0)));
    scene.add(makeAxis(new THREE.Vector3(0, 0, -1.15), new THREE.Vector3(0, 0, 1.15)));

    // Map quantum (x, y, z) -> Three.js (x, z, y) so +Z (|0>) points UP
    const dir = new THREE.Vector3(vector.x, vector.z, vector.y);
    const length = Math.max(0.05, dir.length());
    const arrow = new THREE.ArrowHelper(
      dir.clone().normalize(),
      new THREE.Vector3(0, 0, 0),
      length,
      0xa34e27,
      0.18,
      0.1
    );
    scene.add(arrow);

    let frameId = 0;
    let angle = 0;
    const render = () => {
      angle += 0.004;
      camera.position.x = 2.4 * Math.cos(angle);
      camera.position.z = 2.4 * Math.sin(angle);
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
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-semibold">Bloch Sphere — q{qubitIndex}</span>
        <span className="font-code" style={{ color: "var(--text-muted)" }}>
          ({vector.x.toFixed(2)}, {vector.y.toFixed(2)}, {vector.z.toFixed(2)})
        </span>
      </div>

      {webglError ? (
        <div
          className="flex h-[200px] flex-col items-center justify-center rounded border text-xs"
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
          className="h-[200px] w-full overflow-hidden rounded"
          aria-label={`Bloch sphere for qubit ${qubitIndex} with coordinates x=${vector.x.toFixed(
            2
          )}, y=${vector.y.toFixed(2)}, z=${vector.z.toFixed(2)}`}
        />
      )}
    </div>
  );
}
