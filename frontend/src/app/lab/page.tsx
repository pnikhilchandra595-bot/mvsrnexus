"use client";

import { useState } from "react";
import { CircuitStudio } from "@/components/CircuitStudio";
import { LabExperiments } from "@/components/LabExperiments";
import { PythonRunner } from "@/components/PythonRunner";

export default function LabPage() {
  const [presetKey, setPresetKey] = useState("bell");
  const [studioVersion, setStudioVersion] = useState(0);
  const [workbenchTab, setWorkbenchTab] = useState<"experiments" | "python">("experiments");

  const handleLoadPreset = (preset: string) => {
    setPresetKey(preset);
    setStudioVersion((v) => v + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="w-full space-y-6 px-4 py-6 sm:px-8 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p
            className="font-code text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--accent-helium)" }}
          >
            Virtual Quantum IDE
          </p>
          <h1 className="mt-1 text-3xl font-semibold">Circuit Studio & Workbench</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            10-qubit statevector & noise simulator, phase dials, orbit-draggable Bloch sphere,
            Pyodide Python runner, and structured lab experiments.
          </p>
        </div>

        <div
          className="flex rounded-lg border p-1"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          role="tablist"
          aria-label="Lab bottom workbench"
        >
          <button
            type="button"
            role="tab"
            aria-selected={workbenchTab === "experiments"}
            onClick={() => setWorkbenchTab("experiments")}
            className="rounded-md px-3.5 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor:
                workbenchTab === "experiments" ? "var(--accent-copper)" : "transparent",
              color:
                workbenchTab === "experiments" ? "var(--accent-copper-fg)" : "var(--text-teal)",
            }}
          >
            Lab Experiments (EXP-01..04)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={workbenchTab === "python"}
            onClick={() => setWorkbenchTab("python")}
            className="rounded-md px-3.5 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: workbenchTab === "python" ? "var(--accent-copper)" : "transparent",
              color: workbenchTab === "python" ? "var(--accent-copper-fg)" : "var(--text-teal)",
            }}
          >
            Python Runner (Pyodide)
          </button>
        </div>
      </div>

      <CircuitStudio key={`${presetKey}-${studioVersion}`} initialPreset={presetKey} />

      <div key={workbenchTab} className="tab-panel-enter">
        {workbenchTab === "experiments" ? (
          <LabExperiments onLoadPreset={handleLoadPreset} />
        ) : (
          <PythonRunner />
        )}
      </div>
    </div>
  );
}
