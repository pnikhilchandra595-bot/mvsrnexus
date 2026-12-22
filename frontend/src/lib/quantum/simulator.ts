import type {
  CircuitSpec,
  ComplexAmplitude,
  GateType,
  NoiseConfig,
  PlacedGate,
  SimulationResult,
  StepSnapshot,
} from "./types";

export const MAX_QUBITS = 10;

const INV_SQRT2 = 1 / Math.SQRT2;

type Matrix2x2 = [
  [ComplexAmplitude, ComplexAmplitude],
  [ComplexAmplitude, ComplexAmplitude]
];

function c(re: number, im = 0): ComplexAmplitude {
  return { re, im };
}

function add(a: ComplexAmplitude, b: ComplexAmplitude): ComplexAmplitude {
  return { re: a.re + b.re, im: a.im + b.im };
}

function mul(a: ComplexAmplitude, b: ComplexAmplitude): ComplexAmplitude {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

function mag2(a: ComplexAmplitude): number {
  return a.re * a.re + a.im * a.im;
}

function getSingleQubitMatrix(type: GateType, theta = Math.PI / 2): Matrix2x2 | null {
  switch (type) {
    case "H":
      return [
        [c(INV_SQRT2), c(INV_SQRT2)],
        [c(INV_SQRT2), c(-INV_SQRT2)],
      ];
    case "X":
      return [
        [c(0), c(1)],
        [c(1), c(0)],
      ];
    case "Y":
      return [
        [c(0), c(0, -1)],
        [c(0, 1), c(0)],
      ];
    case "Z":
      return [
        [c(1), c(0)],
        [c(0), c(-1)],
      ];
    case "S":
      return [
        [c(1), c(0)],
        [c(0), c(0, 1)],
      ];
    case "T":
      return [
        [c(1), c(0)],
        [c(0), c(INV_SQRT2, INV_SQRT2)],
      ];
    case "RX": {
      const half = theta / 2;
      return [
        [c(Math.cos(half)), c(0, -Math.sin(half))],
        [c(0, -Math.sin(half)), c(Math.cos(half))],
      ];
    }
    case "RY": {
      const half = theta / 2;
      return [
        [c(Math.cos(half)), c(-Math.sin(half))],
        [c(Math.sin(half)), c(Math.cos(half))],
      ];
    }
    case "RZ": {
      const half = theta / 2;
      return [
        [c(Math.cos(half), -Math.sin(half)), c(0)],
        [c(0), c(Math.cos(half), Math.sin(half))],
      ];
    }
    default:
      return null;
  }
}

function applySingleQubitGate(
  state: ComplexAmplitude[],
  qubits: number,
  target: number,
  mat: Matrix2x2
): ComplexAmplitude[] {
  const next = state.slice();
  // Qubit 0 is MSB in standard ket ordering |q0 q1 ... q_{n-1}>
  const bit = 1 << (qubits - 1 - target);
  const dim = 1 << qubits;

  for (let i = 0; i < dim; i++) {
    if ((i & bit) === 0) {
      const j = i | bit;
      const a0 = state[i];
      const a1 = state[j];
      next[i] = add(mul(mat[0][0], a0), mul(mat[0][1], a1));
      next[j] = add(mul(mat[1][0], a0), mul(mat[1][1], a1));
    }
  }
  return next;
}

function applyCNOT(
  state: ComplexAmplitude[],
  qubits: number,
  control: number,
  target: number
): ComplexAmplitude[] {
  const next = state.slice();
  const cBit = 1 << (qubits - 1 - control);
  const tBit = 1 << (qubits - 1 - target);
  const dim = 1 << qubits;

  for (let i = 0; i < dim; i++) {
    if ((i & cBit) !== 0 && (i & tBit) === 0) {
      const j = i | tBit;
      next[i] = state[j];
      next[j] = state[i];
    }
  }
  return next;
}

function applyCZ(
  state: ComplexAmplitude[],
  qubits: number,
  control: number,
  target: number
): ComplexAmplitude[] {
  const next = state.slice();
  const cBit = 1 << (qubits - 1 - control);
  const tBit = 1 << (qubits - 1 - target);
  const dim = 1 << qubits;

  for (let i = 0; i < dim; i++) {
    if ((i & cBit) !== 0 && (i & tBit) !== 0) {
      next[i] = { re: -state[i].re, im: -state[i].im };
    }
  }
  return next;
}

function applySWAP(
  state: ComplexAmplitude[],
  qubits: number,
  qA: number,
  qB: number
): ComplexAmplitude[] {
  const next = state.slice();
  const bitA = 1 << (qubits - 1 - qA);
  const bitB = 1 << (qubits - 1 - qB);
  const dim = 1 << qubits;

  for (let i = 0; i < dim; i++) {
    const hasA = (i & bitA) !== 0;
    const hasB = (i & bitB) !== 0;
    if (!hasA && hasB) {
      const j = (i | bitA) & ~bitB;
      next[i] = state[j];
      next[j] = state[i];
    }
  }
  return next;
}

function computeProbabilities(state: ComplexAmplitude[]): number[] {
  return state.map((amp) => mag2(amp));
}

/**
 * Computes reduced single-qubit Bloch vector (x, y, z) for each qubit
 * by tracing out all other qubits.
 */
export function computeBlochVectors(
  state: ComplexAmplitude[],
  qubits: number
): Array<{ x: number; y: number; z: number }> {
  const dim = 1 << qubits;
  const vectors: Array<{ x: number; y: number; z: number }> = [];

  for (let q = 0; q < qubits; q++) {
    const bit = 1 << (qubits - 1 - q);
    let rho00 = 0;
    let rho11 = 0;
    let rho01Re = 0;
    let rho01Im = 0;

    for (let i = 0; i < dim; i++) {
      if ((i & bit) === 0) {
        const j = i | bit;
        const a0 = state[i];
        const a1 = state[j];
        rho00 += mag2(a0);
        rho11 += mag2(a1);
        // rho01 += a0 * conj(a1)
        rho01Re += a0.re * a1.re + a0.im * a1.im;
        rho01Im += a0.im * a1.re - a0.re * a1.im;
      }
    }

    vectors.push({
      x: 2 * rho01Re,
      y: -2 * rho01Im,
      z: rho00 - rho11,
    });
  }

  return vectors;
}

function applyDepolarizingAndReadoutNoise(
  probs: number[],
  qubits: number,
  gateCount: number,
  noise: NoiseConfig
): number[] {
  const dim = probs.length;
  // Depolarizing channel shrinks ideal probabilities toward uniform 1/2^n
  const survival = Math.pow(1 - noise.depolarizingRate, Math.max(1, gateCount));
  const uniform = 1 / dim;
  const depol = probs.map((p) => survival * p + (1 - survival) * uniform);

  if (noise.readoutError <= 0) {
    return depol;
  }

  const e = noise.readoutError;
  const noisy = new Array<number>(dim).fill(0);

  for (let idealIdx = 0; idealIdx < dim; idealIdx++) {
    const pIdeal = depol[idealIdx];
    if (pIdeal < 1e-12) continue;

    for (let measIdx = 0; measIdx < dim; measIdx++) {
      // Hamming distance between idealIdx and measIdx
      let diff = idealIdx ^ measIdx;
      let flips = 0;
      while (diff > 0) {
        flips += diff & 1;
        diff >>= 1;
      }
      const prob = Math.pow(e, flips) * Math.pow(1 - e, qubits - flips);
      noisy[measIdx] += pIdeal * prob;
    }
  }

  return noisy;
}

export function sampleCounts(
  probs: number[],
  qubits: number,
  shots: number,
  rng: () => number = Math.random
): Record<string, number> {
  const counts: Record<string, number> = {};
  const cdf: number[] = [];
  let acc = 0;
  for (let i = 0; i < probs.length; i++) {
    acc += probs[i];
    cdf.push(acc);
  }
  if (cdf.length > 0) {
    cdf[cdf.length - 1] = 1;
  }

  for (let s = 0; s < shots; s++) {
    const r = rng();
    let idx = 0;
    while (idx < cdf.length - 1 && r > cdf[idx]) {
      idx++;
    }
    const label = idx.toString(2).padStart(qubits, "0");
    counts[label] = (counts[label] ?? 0) + 1;
  }

  return counts;
}

export function simulateCircuit(
  spec: CircuitSpec,
  options?: { shots?: number; noise?: NoiseConfig; rng?: () => number }
): SimulationResult {
  const qubits = Math.max(1, Math.min(MAX_QUBITS, spec.qubits));
  const shots = options?.shots ?? 1024;
  const dim = 1 << qubits;

  let state: ComplexAmplitude[] = Array.from({ length: dim }, (_, i) =>
    i === 0 ? c(1) : c(0)
  );

  const snapshots: StepSnapshot[] = [
    {
      step: -1,
      label: "Initial |0…0⟩",
      amplitudes: state.slice(),
      probabilities: computeProbabilities(state),
    },
  ];

  // Group gates by step in ascending order
  const sorted = [...spec.gates].sort((a, b) => a.step - b.step || a.target - b.target);
  const stepsMap = new Map<number, PlacedGate[]>();
  for (const g of sorted) {
    if (g.target < 0 || g.target >= qubits) continue;
    if (g.control !== undefined && (g.control < 0 || g.control >= qubits || g.control === g.target)) {
      continue;
    }
    const list = stepsMap.get(g.step) ?? [];
    list.push(g);
    stepsMap.set(g.step, list);
  }

  const stepKeys = [...stepsMap.keys()].sort((a, b) => a - b);
  let activeGateCount = 0;

  for (const stepKey of stepKeys) {
    const gatesInStep = stepsMap.get(stepKey)!;
    const labels: string[] = [];

    for (const gate of gatesInStep) {
      if (gate.type === "MEASURE") {
        labels.push(`M(q${gate.target})`);
        continue;
      }
      activeGateCount++;

      if (gate.type === "CNOT" && gate.control !== undefined) {
        state = applyCNOT(state, qubits, gate.control, gate.target);
        labels.push(`CX(q${gate.control}→q${gate.target})`);
      } else if (gate.type === "CZ" && gate.control !== undefined) {
        state = applyCZ(state, qubits, gate.control, gate.target);
        labels.push(`CZ(q${gate.control},q${gate.target})`);
      } else if (gate.type === "SWAP" && gate.control !== undefined) {
        state = applySWAP(state, qubits, gate.control, gate.target);
        labels.push(`SWAP(q${gate.control},q${gate.target})`);
      } else {
        const mat = getSingleQubitMatrix(gate.type, gate.theta);
        if (mat) {
          state = applySingleQubitGate(state, qubits, gate.target, mat);
          labels.push(`${gate.type}(q${gate.target})`);
        }
      }
    }

    snapshots.push({
      step: stepKey,
      label: labels.join(", ") || `Step ${stepKey + 1}`,
      amplitudes: state.slice(),
      probabilities: computeProbabilities(state),
    });
  }

  const finalProbabilities = computeProbabilities(state);
  const counts = sampleCounts(finalProbabilities, qubits, shots, options?.rng);
  const blochVectors = computeBlochVectors(state, qubits);

  let noisyProbabilities: number[] | undefined;
  let noisyCounts: Record<string, number> | undefined;

  if (options?.noise?.enabled) {
    noisyProbabilities = applyDepolarizingAndReadoutNoise(
      finalProbabilities,
      qubits,
      activeGateCount,
      options.noise
    );
    noisyCounts = sampleCounts(noisyProbabilities, qubits, shots, options?.rng);
  }

  return {
    qubits,
    snapshots,
    finalProbabilities,
    noisyProbabilities,
    counts,
    noisyCounts,
    blochVectors,
    shots,
  };
}

export function toOpenQASM(spec: CircuitSpec): string {
  const lines = [
    "OPENQASM 2.0;",
    'include "qelib1.inc";',
    `qreg q[${spec.qubits}];`,
    `creg c[${spec.qubits}];`,
    "",
  ];

  const sorted = [...spec.gates].sort((a, b) => a.step - b.step || a.target - b.target);
  for (const g of sorted) {
    const theta = (g.theta ?? Math.PI / 2).toFixed(4);
    switch (g.type) {
      case "H":
        lines.push(`h q[${g.target}];`);
        break;
      case "X":
        lines.push(`x q[${g.target}];`);
        break;
      case "Y":
        lines.push(`y q[${g.target}];`);
        break;
      case "Z":
        lines.push(`z q[${g.target}];`);
        break;
      case "S":
        lines.push(`s q[${g.target}];`);
        break;
      case "T":
        lines.push(`t q[${g.target}];`);
        break;
      case "RX":
        lines.push(`rx(${theta}) q[${g.target}];`);
        break;
      case "RY":
        lines.push(`ry(${theta}) q[${g.target}];`);
        break;
      case "RZ":
        lines.push(`rz(${theta}) q[${g.target}];`);
        break;
      case "CNOT":
        if (g.control !== undefined) {
          lines.push(`cx q[${g.control}],q[${g.target}];`);
        }
        break;
      case "CZ":
        if (g.control !== undefined) {
          lines.push(`cz q[${g.control}],q[${g.target}];`);
        }
        break;
      case "SWAP":
        if (g.control !== undefined) {
          lines.push(`swap q[${g.control}],q[${g.target}];`);
        }
        break;
      case "MEASURE":
        lines.push(`measure q[${g.target}] -> c[${g.target}];`);
        break;
    }
  }

  return lines.join("\n");
}

export function toQiskitCode(spec: CircuitSpec): string {
  const lines = [
    "from qiskit import QuantumCircuit",
    "",
    `qc = QuantumCircuit(${spec.qubits}, ${spec.qubits})`,
  ];

  const sorted = [...spec.gates].sort((a, b) => a.step - b.step || a.target - b.target);
  for (const g of sorted) {
    const theta = (g.theta ?? Math.PI / 2).toFixed(4);
    switch (g.type) {
      case "H":
        lines.push(`qc.h(${g.target})`);
        break;
      case "X":
        lines.push(`qc.x(${g.target})`);
        break;
      case "Y":
        lines.push(`qc.y(${g.target})`);
        break;
      case "Z":
        lines.push(`qc.z(${g.target})`);
        break;
      case "S":
        lines.push(`qc.s(${g.target})`);
        break;
      case "T":
        lines.push(`qc.t(${g.target})`);
        break;
      case "RX":
        lines.push(`qc.rx(${theta}, ${g.target})`);
        break;
      case "RY":
        lines.push(`qc.ry(${theta}, ${g.target})`);
        break;
      case "RZ":
        lines.push(`qc.rz(${theta}, ${g.target})`);
        break;
      case "CNOT":
        if (g.control !== undefined) {
          lines.push(`qc.cx(${g.control}, ${g.target})`);
        }
        break;
      case "CZ":
        if (g.control !== undefined) {
          lines.push(`qc.cz(${g.control}, ${g.target})`);
        }
        break;
      case "SWAP":
        if (g.control !== undefined) {
          lines.push(`qc.swap(${g.control}, ${g.target})`);
        }
        break;
      case "MEASURE":
        lines.push(`qc.measure(${g.target}, ${g.target})`);
        break;
    }
  }

  return lines.join("\n");
}

export function encodeCircuitToQuery(spec: CircuitSpec): string {
  const compact = {
    q: spec.qubits,
    t: spec.title,
    g: spec.gates.map((gate) => ({
      y: gate.type,
      t: gate.target,
      c: gate.control,
      a: gate.theta,
      s: gate.step,
    })),
  };
  const json = JSON.stringify(compact);
  if (typeof Buffer !== "undefined") {
    return Buffer.from(json, "utf-8").toString("base64url");
  }
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeCircuitFromQuery(encoded: string): CircuitSpec | null {
  try {
    let json: string;
    if (typeof Buffer !== "undefined") {
      json = Buffer.from(encoded, "base64url").toString("utf-8");
    } else {
      const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
      const bin = atob(padded);
      const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
      json = new TextDecoder().decode(bytes);
    }
    const parsed = JSON.parse(json) as {
      q: number;
      t?: string;
      g: Array<{ y: GateType; t: number; c?: number; a?: number; s: number }>;
    };
    if (!parsed || typeof parsed.q !== "number" || !Array.isArray(parsed.g)) {
      return null;
    }
    return {
      qubits: Math.max(1, Math.min(MAX_QUBITS, parsed.q)),
      title: parsed.t,
      gates: parsed.g.map((item, idx) => ({
        id: `restored-${idx}`,
        type: item.y,
        target: item.t,
        control: item.c,
        theta: item.a,
        step: item.s,
      })),
    };
  } catch {
    return null;
  }
}
