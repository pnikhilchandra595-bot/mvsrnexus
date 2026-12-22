"use client";

import { useState } from "react";
import { CircuitStudio } from "@/components/CircuitStudio";
import { LabExperiments } from "@/components/LabExperiments";
import { PythonRunner } from "@/components/PythonRunner";

export default function LabPage() {
  const [presetKey, setPresetKey] = useState("bell");
  const [studioVersion, setStudioVersion] = useState(0);

  const handleLoadPreset = (preset: string) => {
    setPresetKey(preset);
    setStudioVersion((v) => v + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <p
          className="font-code text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--accent-helium)" }}
        >
          Virtual Quantum Lab
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Circuit Studio & Experiments</h1>
        <p className="mt-1 max-w-2xl text-sm" style={{ color: "var(--text-muted)" }}>
          Build circuits up to 10 qubits, scrub gate-by-gate through the statevector, inspect
          single-qubit Bloch vectors, toggle NISQ noise, and complete structured lab experiments.
        </p>
      </div>

      <CircuitStudio key={`${presetKey}-${studioVersion}`} initialPreset={presetKey} />

      <PythonRunner />

      <LabExperiments onLoadPreset={handleLoadPreset} />
    </div>
  );
}
