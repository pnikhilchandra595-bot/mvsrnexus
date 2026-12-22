import { describe, expect, it } from "vitest";
import {
  decodeCircuitFromQuery,
  encodeCircuitToQuery,
  simulateCircuit,
  toOpenQASM,
  toQiskitCode,
} from "./simulator";
import type { CircuitSpec } from "./types";

describe("Quantum Statevector Simulator", () => {
  it("produces an exact Bell state |00> + |11>", () => {
    const bell: CircuitSpec = {
      qubits: 2,
      gates: [
        { id: "1", type: "H", target: 0, step: 0 },
        { id: "2", type: "CNOT", control: 0, target: 1, step: 1 },
      ],
    };

    const res = simulateCircuit(bell, { shots: 500 });
    expect(res.finalProbabilities[0]).toBeCloseTo(0.5, 6); // |00>
    expect(res.finalProbabilities[1]).toBeCloseTo(0, 6);   // |01>
    expect(res.finalProbabilities[2]).toBeCloseTo(0, 6);   // |10>
    expect(res.finalProbabilities[3]).toBeCloseTo(0.5, 6); // |11>
    expect(res.snapshots).toHaveLength(3);
  });

  it("verifies quantum interference H -> H returns to |0>", () => {
    const spec: CircuitSpec = {
      qubits: 1,
      gates: [
        { id: "1", type: "H", target: 0, step: 0 },
        { id: "2", type: "H", target: 0, step: 1 },
      ],
    };

    const res = simulateCircuit(spec);
    expect(res.finalProbabilities[0]).toBeCloseTo(1, 6);
    expect(res.finalProbabilities[1]).toBeCloseTo(0, 6);
    expect(res.blochVectors[0].z).toBeCloseTo(1, 5);
  });

  it("prepares a 3-qubit GHZ state", () => {
    const ghz: CircuitSpec = {
      qubits: 3,
      gates: [
        { id: "1", type: "H", target: 0, step: 0 },
        { id: "2", type: "CNOT", control: 0, target: 1, step: 1 },
        { id: "3", type: "CNOT", control: 1, target: 2, step: 2 },
      ],
    };

    const res = simulateCircuit(ghz);
    expect(res.finalProbabilities[0]).toBeCloseTo(0.5, 6); // |000>
    expect(res.finalProbabilities[7]).toBeCloseTo(0.5, 6); // |111>
  });

  it("applies depolarizing and readout noise when enabled", () => {
    const spec: CircuitSpec = {
      qubits: 1,
      gates: [{ id: "1", type: "X", target: 0, step: 0 }],
    };

    const res = simulateCircuit(spec, {
      noise: { enabled: true, depolarizingRate: 0.05, readoutError: 0.04 },
    });

    expect(res.noisyProbabilities).toBeDefined();
    expect(res.noisyProbabilities![1]).toBeLessThan(1);
    expect(res.noisyProbabilities![0]).toBeGreaterThan(0);
  });

  it("generates valid OpenQASM 2.0 and Qiskit code", () => {
    const spec: CircuitSpec = {
      qubits: 2,
      gates: [
        { id: "1", type: "H", target: 0, step: 0 },
        { id: "2", type: "CNOT", control: 0, target: 1, step: 1 },
        { id: "3", type: "MEASURE", target: 0, step: 2 },
      ],
    };

    const qasm = toOpenQASM(spec);
    const qiskit = toQiskitCode(spec);

    expect(qasm).toContain("OPENQASM 2.0;");
    expect(qasm).toContain("cx q[0],q[1];");
    expect(qiskit).toContain("QuantumCircuit(2, 2)");
    expect(qiskit).toContain("qc.cx(0, 1)");
  });

  it("round-trips shareable circuit state via URL encoding", () => {
    const spec: CircuitSpec = {
      qubits: 3,
      title: "Bell Test",
      gates: [
        { id: "1", type: "H", target: 0, step: 0 },
        { id: "2", type: "CNOT", control: 0, target: 1, step: 1 },
      ],
    };

    const encoded = encodeCircuitToQuery(spec);
    const decoded = decodeCircuitFromQuery(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded!.qubits).toBe(3);
    expect(decoded!.title).toBe("Bell Test");
    expect(decoded!.gates).toHaveLength(2);
    expect(decoded!.gates[1].control).toBe(0);
  });
});
