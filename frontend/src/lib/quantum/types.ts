export type GateType =
  | "H"
  | "X"
  | "Y"
  | "Z"
  | "S"
  | "T"
  | "RX"
  | "RY"
  | "RZ"
  | "CNOT"
  | "CZ"
  | "SWAP"
  | "MEASURE";

export interface PlacedGate {
  id: string;
  type: GateType;
  /** Primary target qubit (0-indexed). For CNOT/CZ, this is the target qubit. */
  target: number;
  /** Control qubit for two-qubit gates (CNOT, CZ) or second qubit for SWAP. */
  control?: number;
  /** Rotation angle in radians for RX, RY, RZ. */
  theta?: number;
  /** Column / time step index (0-indexed). */
  step: number;
}

export interface CircuitSpec {
  qubits: number;
  gates: PlacedGate[];
  title?: string;
}

export interface ComplexAmplitude {
  re: number;
  im: number;
}

export interface StepSnapshot {
  step: number;
  label: string;
  amplitudes: ComplexAmplitude[];
  probabilities: number[];
}

export interface SimulationResult {
  qubits: number;
  snapshots: StepSnapshot[];
  finalProbabilities: number[];
  noisyProbabilities?: number[];
  counts: Record<string, number>;
  noisyCounts?: Record<string, number>;
  blochVectors: Array<{ x: number; y: number; z: number }>;
  shots: number;
}

export interface NoiseConfig {
  enabled: boolean;
  /** Single-qubit / two-qubit depolarizing error rate (0 to 0.2). */
  depolarizingRate: number;
  /** Readout bit-flip error rate (0 to 0.2). */
  readoutError: number;
}
