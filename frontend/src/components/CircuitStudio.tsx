"use client";

import { useEffect, useMemo, useState } from "react";
import {
  decodeCircuitFromQuery,
  encodeCircuitToQuery,
  MAX_QUBITS,
  simulateCircuit,
  toOpenQASM,
  toQiskitCode,
} from "@/lib/quantum/simulator";
import type { CircuitSpec, GateType, NoiseConfig, PlacedGate } from "@/lib/quantum/types";
import { BlochSphere } from "./BlochSphere";
import { showToast } from "./ToastHost";
import { Copy, Play, RotateCcw, Share2, Trash2 } from "lucide-react";

const GATE_PALETTE: Array<{ type: GateType; label: string; twoQubit?: boolean }> = [
  { type: "H", label: "H" },
  { type: "X", label: "X" },
  { type: "Y", label: "Y" },
  { type: "Z", label: "Z" },
  { type: "S", label: "S" },
  { type: "T", label: "T" },
  { type: "RY", label: "RY(π/2)" },
  { type: "CNOT", label: "CNOT", twoQubit: true },
  { type: "CZ", label: "CZ", twoQubit: true },
  { type: "SWAP", label: "SWAP", twoQubit: true },
  { type: "MEASURE", label: "M" },
];

function getGateStyle(type: GateType) {
  if (type === "MEASURE") {
    return { bg: "var(--accent-brass)", fg: "#12302F", border: "var(--accent-brass)" };
  }
  if (type === "RX" || type === "RY" || type === "RZ") {
    return { bg: "var(--accent-plum)", fg: "#ffffff", border: "var(--accent-plum)" };
  }
  if (type === "CNOT" || type === "CZ" || type === "SWAP") {
    return { bg: "var(--accent-helium)", fg: "#0a1128", border: "var(--accent-helium)" };
  }
  return { bg: "var(--accent-copper)", fg: "var(--accent-copper-fg)", border: "var(--accent-copper)" };
}

function formatGateLabel(type: GateType) {
  if (type === "CNOT") return "⊕";
  if (type === "MEASURE") return "M";
  if (type === "RY") return "RY";
  return type;
}

export const PRESET_CIRCUITS: Record<string, CircuitSpec> = {
  bell: {
    qubits: 2,
    title: "Bell State |Φ+⟩",
    gates: [
      { id: "b1", type: "H", target: 0, step: 0 },
      { id: "b2", type: "CNOT", control: 0, target: 1, step: 1 },
      { id: "b3", type: "MEASURE", target: 0, step: 2 },
      { id: "b4", type: "MEASURE", target: 1, step: 2 },
    ],
  },
  superposition: {
    qubits: 2,
    title: "Uniform Superposition",
    gates: [
      { id: "s1", type: "H", target: 0, step: 0 },
      { id: "s2", type: "H", target: 1, step: 0 },
      { id: "s3", type: "MEASURE", target: 0, step: 1 },
      { id: "s4", type: "MEASURE", target: 1, step: 1 },
    ],
  },
  interference: {
    qubits: 1,
    title: "Phase Interference (H–Z–H)",
    gates: [
      { id: "i1", type: "H", target: 0, step: 0 },
      { id: "i2", type: "Z", target: 0, step: 1 },
      { id: "i3", type: "H", target: 0, step: 2 },
      { id: "i4", type: "MEASURE", target: 0, step: 3 },
    ],
  },
  ghz: {
    qubits: 3,
    title: "3-Qubit GHZ State",
    gates: [
      { id: "g1", type: "H", target: 0, step: 0 },
      { id: "g2", type: "CNOT", control: 0, target: 1, step: 1 },
      { id: "g3", type: "CNOT", control: 1, target: 2, step: 2 },
      { id: "g4", type: "MEASURE", target: 0, step: 3 },
      { id: "g5", type: "MEASURE", target: 1, step: 3 },
      { id: "g6", type: "MEASURE", target: 2, step: 3 },
    ],
  },
  bitflip: {
    qubits: 3,
    title: "3-Qubit Bit-Flip Code",
    gates: [
      { id: "bf1", type: "CNOT", control: 0, target: 1, step: 0 },
      { id: "bf2", type: "CNOT", control: 0, target: 2, step: 1 },
      { id: "bf3", type: "X", target: 0, step: 2 },
      { id: "bf4", type: "MEASURE", target: 0, step: 3 },
      { id: "bf5", type: "MEASURE", target: 1, step: 3 },
      { id: "bf6", type: "MEASURE", target: 2, step: 3 },
    ],
  },
};

interface CircuitStudioProps {
  compact?: boolean;
  initialPreset?: string;
}

export function CircuitStudio({ compact = false, initialPreset = "bell" }: CircuitStudioProps) {
  const [spec, setSpec] = useState<CircuitSpec>(
    () => PRESET_CIRCUITS[initialPreset] ?? PRESET_CIRCUITS.bell
  );
  const [selectedGate, setSelectedGate] = useState<GateType>("H");
  const [pendingControl, setPendingControl] = useState<{ qubit: number; step: number } | null>(
    null
  );
  const [noise, setNoise] = useState<NoiseConfig>({
    enabled: false,
    depolarizingRate: 0.03,
    readoutError: 0.02,
  });
  const [shotsSeed, setShotsSeed] = useState(1);
  const [scrubberIndex, setScrubberIndex] = useState<number | null>(null);
  const [selectedQubitForBloch, setSelectedQubitForBloch] = useState(0);
  const [codeTab, setCodeTab] = useState<"qiskit" | "qasm">("qiskit");
  const [pulseKey, setPulseKey] = useState(0);
  const [hoverCell, setHoverCell] = useState<{ qubit: number; step: number } | null>(null);
  const [flashGateId, setFlashGateId] = useState<string | null>(null);
  const [probView, setProbView] = useState<"bars" | "wheel">("bars");

  // Restore circuit from ?c= URL parameter on /lab
  useEffect(() => {
    if (compact || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const c = params.get("c");
    const preset = params.get("preset");
    if (c) {
      const decoded = decodeCircuitFromQuery(c);
      if (decoded) setSpec(decoded);
    } else if (preset && PRESET_CIRCUITS[preset]) {
      setSpec(PRESET_CIRCUITS[preset]);
    }
  }, [compact]);

  const maxSteps = compact ? 5 : 8;

  const simResult = useMemo(() => {
    // Deterministic-ish re-run trigger via shotsSeed
    void shotsSeed;
    return simulateCircuit(spec, {
      shots: 1024,
      noise: noise.enabled ? noise : undefined,
    });
  }, [spec, noise, shotsSeed]);

  const activeSnapshotIdx =
    scrubberIndex !== null
      ? Math.min(scrubberIndex, simResult.snapshots.length - 1)
      : simResult.snapshots.length - 1;
  const activeSnapshot = simResult.snapshots[activeSnapshotIdx];

  const isTwoQubit = selectedGate === "CNOT" || selectedGate === "CZ" || selectedGate === "SWAP";

  const handleCellClick = (qubit: number, step: number) => {
    // If a gate already exists at this exact target+step, remove it on click
    const existing = spec.gates.find(
      (g) => g.step === step && (g.target === qubit || g.control === qubit)
    );
    if (existing) {
      setSpec((prev) => ({
        ...prev,
        gates: prev.gates.filter((g) => g.id !== existing.id),
      }));
      setPendingControl(null);
      return;
    }

    if (isTwoQubit) {
      if (!pendingControl) {
        setPendingControl({ qubit, step });
        return;
      }
      if (pendingControl.qubit === qubit) {
        setPendingControl(null);
        return;
      }
      const newGate: PlacedGate = {
        id: `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: selectedGate,
        control: pendingControl.qubit,
        target: qubit,
        step: pendingControl.step,
      };
      setSpec((prev) => ({ ...prev, gates: [...prev.gates, newGate] }));
      setPendingControl(null);
      setFlashGateId(newGate.id);
      window.setTimeout(() => {
        setFlashGateId((cur) => (cur === newGate.id ? null : cur));
      }, 600);
      return;
    }

    const newGate: PlacedGate = {
      id: `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: selectedGate,
      target: qubit,
      theta: selectedGate === "RY" ? Math.PI / 2 : undefined,
      step,
    };
    setSpec((prev) => ({ ...prev, gates: [...prev.gates, newGate] }));
  };

  const setQubitCount = (count: number) => {
    const clamped = Math.max(1, Math.min(MAX_QUBITS, count));
    setSpec((prev) => ({
      ...prev,
      qubits: clamped,
      gates: prev.gates.filter(
        (g) => g.target < clamped && (g.control === undefined || g.control < clamped)
      ),
    }));
    if (selectedQubitForBloch >= clamped) setSelectedQubitForBloch(0);
  };

  const handleShare = async () => {
    const encoded = encodeCircuitToQuery(spec);
    const url = `${window.location.origin}/lab?c=${encoded}`;
    await navigator.clipboard?.writeText(url);
    showToast("Shareable circuit link copied to clipboard");
  };

  const codeText = codeTab === "qiskit" ? toQiskitCode(spec) : toOpenQASM(spec);

  const handleCopyCode = async () => {
    await navigator.clipboard?.writeText(codeText);
    showToast(`${codeTab === "qiskit" ? "Qiskit" : "OpenQASM 2.0"} code copied`);
  };

  // Top basis states sorted by probability with complex amplitude & phase angle
  const basisEntries = useMemo(() => {
    const entries: Array<{
      label: string;
      ideal: number;
      noisy?: number;
      re: number;
      im: number;
      phaseDeg: number;
    }> = [];
    const dim = 1 << spec.qubits;
    for (let i = 0; i < dim; i++) {
      const label = i.toString(2).padStart(spec.qubits, "0");
      const ideal = activeSnapshot.probabilities[i] ?? 0;
      const noisy = simResult.noisyProbabilities?.[i];
      const amp = activeSnapshot.amplitudes[i] ?? { re: 0, im: 0 };
      const phaseDeg = (Math.atan2(amp.im, amp.re) * 180) / Math.PI;
      if (ideal > 0.005 || (noisy !== undefined && noisy > 0.005) || dim <= 8) {
        entries.push({ label, ideal, noisy, re: amp.re, im: amp.im, phaseDeg });
      }
    }
    return entries.slice(0, 16);
  }, [spec.qubits, activeSnapshot.probabilities, activeSnapshot.amplitudes, simResult.noisyProbabilities]);

  return (
    <div
      className="rounded-lg border p-4 sm:p-5"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-surface)",
      }}
    >
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-notebook text-base font-semibold">
            {spec.title ?? "Quantum Circuit"}
          </span>
          {!compact && (
            <label className="ml-2 flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
              Qubits:
              <select
                value={spec.qubits}
                onChange={(e) => setQubitCount(Number(e.target.value))}
                className="rounded border px-2 py-1 font-code text-xs"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-elevated)",
                  color: "var(--text-teal)",
                }}
              >
                {Array.from({ length: MAX_QUBITS }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {Object.entries(PRESET_CIRCUITS).map(([key, preset]) => {
            const active = spec.title === preset.title;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setSpec(preset);
                  setScrubberIndex(null);
                  setPendingControl(null);
                }}
                className="rounded-full border px-2.5 py-1 text-xs font-medium transition-colors"
                style={{
                  borderColor: active ? "var(--accent-helium)" : "var(--border-subtle)",
                  backgroundColor: active ? "var(--accent-helium)" : "var(--bg-elevated)",
                  color: active ? "#0a1128" : "var(--text-teal)",
                }}
              >
                {key === "bell"
                  ? "Bell State"
                  : key === "superposition"
                  ? "Superposition"
                  : key === "interference"
                  ? "Interference"
                  : key === "ghz"
                  ? "GHZ-3"
                  : "Bit-Flip"}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setShotsSeed((s) => s + 1);
              setPulseKey((k) => k + 1);
            }}
            className="nexus-btn flex items-center gap-1 rounded px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: "var(--accent-copper)",
              color: "var(--accent-copper-fg)",
            }}
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Measure (1024)
          </button>

          <button
            type="button"
            onClick={() => {
              setSpec((prev) => ({ ...prev, gates: [] }));
              setScrubberIndex(null);
              setPendingControl(null);
            }}
            className="flex items-center gap-1 rounded border px-2 py-1 text-xs"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
            aria-label="Clear all gates"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>

          {!compact && (
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              Share
            </button>
          )}
        </div>
      </div>

      {/* Gate shelf (tap gate, then tap wire) */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5" role="toolbar" aria-label="Quantum gate shelf">
        <span className="mr-1 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
          Gate:
        </span>
        {GATE_PALETTE.map((g) => {
          const active = selectedGate === g.type;
          const paletteStyle = getGateStyle(g.type);
          return (
            <button
              key={g.type}
              type="button"
              onClick={() => {
                setSelectedGate(g.type);
                setPendingControl(null);
              }}
              aria-pressed={active}
              className="rounded border px-2.5 py-1 font-code text-xs font-semibold transition-all"
              style={{
                borderColor: active ? paletteStyle.border : "var(--border-strong)",
                backgroundColor: active ? paletteStyle.bg : "var(--bg-elevated)",
                color: active ? paletteStyle.fg : "var(--text-teal)",
                boxShadow: active ? `0 0 12px -3px ${paletteStyle.bg}` : "none",
              }}
            >
              {g.label}
            </button>
          );
        })}
        {pendingControl && (
          <span className="ml-2 text-xs font-medium" style={{ color: "var(--accent-plum)" }}>
            Select target qubit for {selectedGate} (control: q{pendingControl.qubit})
          </span>
        )}
      </div>

      {/* Circuit Grid (accessible SVG + interactive cells) */}
      <div
        className="notebook-grid mt-4 overflow-x-auto rounded border p-3"
        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
      >
        <p className="sr-only">
          Quantum circuit with {spec.qubits} qubits and {spec.gates.length} gates:{" "}
          {spec.gates.map((g) => `${g.type} on q${g.target} at step ${g.step}`).join(", ")}
        </p>

        <div className="relative min-w-[460px] space-y-2">
          {/* Glowing vertical connectors for two-qubit gates */}
          <div className="pointer-events-none absolute inset-y-0 left-12 right-0">
            {spec.gates
              .filter((g) => g.control !== undefined && g.step < maxSteps)
              .map((g) => {
                const topRow = Math.min(g.control!, g.target);
                const bottomRow = Math.max(g.control!, g.target);
                const topPx = topRow * 44 + 18;
                const heightPx = (bottomRow - topRow) * 44;
                const isFlashing = g.id === flashGateId;
                return (
                  <div key={`conn-${g.id}`}>
                    <div
                      className="absolute w-0.5 -translate-x-1/2 rounded-full"
                      style={{
                        left: `${((g.step + 0.5) / maxSteps) * 100}%`,
                        top: `${topPx}px`,
                        height: `${heightPx}px`,
                        backgroundColor: "var(--accent-helium)",
                        boxShadow: "0 0 8px var(--accent-helium)",
                        opacity: 0.75,
                      }}
                    />
                    {isFlashing && (
                      <div
                        className="entanglement-flash-beam absolute w-1 rounded-full"
                        style={{
                          left: `${((g.step + 0.5) / maxSteps) * 100}%`,
                          top: `${topPx}px`,
                          height: `${heightPx}px`,
                          background: "linear-gradient(180deg, #ffffff, var(--accent-helium))",
                        }}
                      />
                    )}
                  </div>
                );
              })}
          </div>

          {Array.from({ length: spec.qubits }, (_, q) => (
            <div key={q} className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedQubitForBloch(q)}
                className="w-10 shrink-0 rounded px-1.5 py-1 text-left font-code text-xs font-semibold"
                style={{
                  color: selectedQubitForBloch === q ? "var(--accent-plum)" : "var(--text-teal)",
                }}
                title="Inspect qubit on Bloch sphere"
              >
                q{q} |0⟩
              </button>

              {/* Wire line + signal pulse */}
              <div className="relative grid flex-1 grid-cols-5 gap-2 sm:grid-cols-8" style={{ gridTemplateColumns: `repeat(${maxSteps}, minmax(0, 1fr))` }}>
                <div
                  className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2"
                  style={{ backgroundColor: "var(--border-strong)" }}
                />
                {pulseKey > 0 && (
                  <span key={`${pulseKey}-${q}`} className="wire-pulse-dot pointer-events-none" />
                )}

                {Array.from({ length: maxSteps }, (_, step) => {
                  const gateHere = spec.gates.find((g) => g.step === step && g.target === q);
                  const controlHere = spec.gates.find((g) => g.step === step && g.control === q);
                  const isPending =
                    pendingControl?.qubit === q && pendingControl?.step === step;
                  const isHovered =
                    hoverCell?.qubit === q && hoverCell?.step === step && !gateHere && !controlHere && !isPending;
                  const gateStyle = gateHere ? getGateStyle(gateHere.type) : null;
                  const ghostStyle = getGateStyle(selectedGate);

                  return (
                    <button
                      key={step}
                      type="button"
                      onClick={() => handleCellClick(q, step)}
                      onMouseEnter={() => setHoverCell({ qubit: q, step })}
                      onMouseLeave={() => setHoverCell((prev) => (prev?.qubit === q && prev?.step === step ? null : prev))}
                      aria-label={
                        gateHere
                          ? `Remove ${gateHere.type} gate on q${q} step ${step}`
                          : controlHere
                          ? `Remove ${controlHere.type} control on q${q} step ${step}`
                          : `Place ${selectedGate} on q${q} step ${step}`
                      }
                      className="relative z-10 flex h-9 items-center justify-center rounded border border-transparent text-xs font-code transition-colors hover:border-dashed hover:border-current"
                    >
                      {gateHere && gateStyle ? (
                        <span
                          className="flex h-7 min-w-[28px] items-center justify-center rounded px-1.5 font-semibold shadow-sm"
                          style={{
                            backgroundColor: gateStyle.bg,
                            color: gateStyle.fg,
                          }}
                        >
                          {formatGateLabel(gateHere.type)}
                        </span>
                      ) : controlHere ? (
                        <span
                          className="flex h-4 w-4 items-center justify-center rounded-full text-[10px]"
                          style={{
                            backgroundColor: "var(--accent-helium)",
                            color: "#0a1128",
                            boxShadow: "0 0 8px var(--accent-helium)",
                          }}
                        >
                          ●
                        </span>
                      ) : isPending ? (
                        <span
                          className="flex h-5 w-5 items-center justify-center rounded-full border-2"
                          style={{ borderColor: "var(--accent-plum)" }}
                        >
                          ●
                        </span>
                      ) : isHovered ? (
                        <span
                          className="pointer-events-none flex h-7 min-w-[28px] items-center justify-center rounded px-1.5 font-semibold opacity-45"
                          style={{
                            backgroundColor: ghostStyle.bg,
                            color: ghostStyle.fg,
                          }}
                        >
                          {isTwoQubit && !pendingControl ? "●" : formatGateLabel(selectedGate)}
                        </span>
                      ) : (
                        <span className="opacity-0">+</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Time Scrubber + Noise Toggle */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3 min-w-[220px]">
          <span className="text-xs font-semibold whitespace-nowrap" style={{ color: "var(--text-muted)" }}>
            Time step:
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(0, simResult.snapshots.length - 1)}
            value={activeSnapshotIdx}
            onChange={(e) => setScrubberIndex(Number(e.target.value))}
            aria-label="Time scrubber across circuit steps"
            className="w-full accent-[#A34E27]"
          />
          <span className="font-code text-xs whitespace-nowrap">
            {activeSnapshot.label}
          </span>
          {scrubberIndex !== null && (
            <button
              type="button"
              onClick={() => setScrubberIndex(null)}
              className="text-xs underline"
              style={{ color: "var(--accent-plum)" }}
            >
              <RotateCcw className="inline h-3 w-3 mr-0.5" />
              End
            </button>
          )}
        </div>

        <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={noise.enabled}
            onChange={(e) => setNoise((n) => ({ ...n, enabled: e.target.checked }))}
            className="h-4 w-4 accent-[#2F6F95]"
          />
          Compare with NISQ noise (3% depol, 2% readout)
        </label>
      </div>

      {/* Measurement Tallies + Bloch Sphere */}
      <div className={`mt-5 grid gap-5 ${compact ? "md:grid-cols-1" : "lg:grid-cols-12"}`}>
        <div
          className={`rounded-lg border p-3 ${compact ? "" : "lg:col-span-8"}`}
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold">
              State Probabilities {noise.enabled ? "(Ideal vs. Noisy)" : ""}
            </span>
            <div className="flex items-center gap-2">
              <div
                className="flex rounded border p-0.5"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
                role="tablist"
                aria-label="Probability view mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={probView === "bars"}
                  onClick={() => setProbView("bars")}
                  className="rounded px-2 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: probView === "bars" ? "var(--accent-copper)" : "transparent",
                    color: probView === "bars" ? "var(--accent-copper-fg)" : "var(--text-muted)",
                  }}
                >
                  Bars
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={probView === "wheel"}
                  onClick={() => setProbView("wheel")}
                  className="rounded px-2 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: probView === "wheel" ? "var(--accent-copper)" : "transparent",
                    color: probView === "wheel" ? "var(--accent-copper-fg)" : "var(--text-muted)",
                  }}
                >
                  Phase Wheel
                </button>
              </div>
              <span className="font-code" style={{ color: "var(--text-muted)" }}>
                1024 shots
              </span>
            </div>
          </div>

          {probView === "wheel" ? (
            <div key="wheel" className="tab-panel-enter flex flex-col items-center gap-3 sm:flex-row sm:justify-around">
              <svg
                width="210"
                height="210"
                viewBox="0 0 220 220"
                className="shrink-0"
                role="img"
                aria-label="Radial phase-amplitude wheel"
              >
                {[22, 44, 66, 88].map((r) => (
                  <circle
                    key={r}
                    cx="110"
                    cy="110"
                    r={r}
                    fill="none"
                    stroke="var(--border-subtle)"
                    strokeDasharray={r === 88 ? undefined : "3 4"}
                  />
                ))}
                {basisEntries.map((entry, idx) => {
                  const angle = (idx / Math.max(1, basisEntries.length)) * Math.PI * 2 - Math.PI / 2;
                  const mag = Math.sqrt(Math.max(0, entry.ideal));
                  const r = Math.max(6, mag * 84);
                  const x = 110 + Math.cos(angle) * r;
                  const y = 110 + Math.sin(angle) * r;
                  const lx = 110 + Math.cos(angle) * 98;
                  const ly = 110 + Math.sin(angle) * 98;
                  return (
                    <g key={entry.label}>
                      <line
                        x1="110"
                        y1="110"
                        x2={x}
                        y2={y}
                        stroke="var(--accent-helium)"
                        strokeWidth={entry.ideal > 0.01 ? "2.2" : "1"}
                        strokeOpacity={entry.ideal > 0.01 ? 0.9 : 0.25}
                      />
                      <circle
                        cx={x}
                        cy={y}
                        r={entry.ideal > 0.01 ? 4.5 : 2.2}
                        fill={entry.ideal > 0.01 ? "var(--accent-brass)" : "var(--text-muted)"}
                      />
                      <text
                        x={lx}
                        y={ly}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="9"
                        className="font-code"
                        fill="var(--text-teal)"
                      >
                        |{entry.label}⟩
                      </text>
                    </g>
                  );
                })}
                <circle cx="110" cy="110" r="3" fill="#ffffff" />
              </svg>

              <div className="grid max-h-48 grid-cols-2 gap-x-4 gap-y-1.5 overflow-y-auto text-xs">
                {basisEntries.map((entry) => (
                  <div key={entry.label} className="flex items-center gap-2 font-code">
                    <span style={{ color: "var(--accent-helium)" }}>|{entry.label}⟩</span>
                    <span>{(entry.ideal * 100).toFixed(1)}%</span>
                    <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {entry.phaseDeg.toFixed(0)}°
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
          <div key="bars" className="tab-panel-enter space-y-1.5">
            {basisEntries.map((entry) => (
              <div key={entry.label} className="flex items-center gap-2 text-xs">
                <span className="w-16 shrink-0 font-code">|{entry.label}⟩</span>
                {/* Circular Phase Dial */}
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  className="shrink-0"
                  aria-label={`Phase ${entry.phaseDeg.toFixed(0)} degrees`}
                >
                  <circle cx="10" cy="10" r="8" fill="none" stroke="var(--border-strong)" strokeWidth="1.5" />
                  <line
                    x1="10"
                    y1="10"
                    x2={10 + 7 * Math.cos((entry.phaseDeg * Math.PI) / 180)}
                    y2={10 - 7 * Math.sin((entry.phaseDeg * Math.PI) / 180)}
                    stroke="var(--accent-helium)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="flex-1 space-y-1">
                  <div className="h-3 w-full overflow-hidden rounded bg-black/5 dark:bg-white/10">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${Math.round(entry.ideal * 100)}%`,
                        backgroundColor: "var(--accent-brass)",
                      }}
                    />
                  </div>
                  {noise.enabled && entry.noisy !== undefined && (
                    <div className="h-2 w-full overflow-hidden rounded bg-black/5 dark:bg-white/10">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${Math.round(entry.noisy * 100)}%`,
                          backgroundColor: "var(--accent-helium)",
                        }}
                      />
                    </div>
                  )}
                </div>
                <span className="hidden w-28 shrink-0 text-right font-code text-[11px] sm:inline" style={{ color: "var(--text-muted)" }}>
                  {entry.re.toFixed(2)}{entry.im >= 0 ? "+" : ""}{entry.im.toFixed(2)}i
                </span>
                <span className="w-14 shrink-0 text-right font-code">
                  {(entry.ideal * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
          )}
        </div>

        {!compact && (
          <div className="lg:col-span-4">
            <BlochSphere
              vector={simResult.blochVectors[selectedQubitForBloch] ?? { x: 0, y: 0, z: 1 }}
              qubitIndex={selectedQubitForBloch}
            />
          </div>
        )}
      </div>

      {/* Synchronized Code Drawer (Qiskit & OpenQASM) */}
      {!compact && (
        <div
          className="mt-5 rounded-lg border p-3"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
        >
          <div className="mb-2 flex items-center justify-between">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCodeTab("qiskit")}
                className="rounded px-2.5 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: codeTab === "qiskit" ? "var(--accent-plum)" : "transparent",
                  color: codeTab === "qiskit" ? "#fff" : "var(--text-teal)",
                }}
              >
                Qiskit (Python)
              </button>
              <button
                type="button"
                onClick={() => setCodeTab("qasm")}
                className="rounded px-2.5 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: codeTab === "qasm" ? "var(--accent-plum)" : "transparent",
                  color: codeTab === "qasm" ? "#fff" : "var(--text-teal)",
                }}
              >
                OpenQASM 2.0
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className="flex items-center gap-1 rounded border px-2 py-1 text-xs"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy
            </button>
          </div>

          <pre
            key={codeTab}
            className="tab-panel-enter max-h-48 overflow-auto rounded p-3 font-code text-xs"
            style={{ backgroundColor: "var(--bg-frost)" }}
          >
            <code>{codeText}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
