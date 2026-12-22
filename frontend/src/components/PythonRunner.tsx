"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";

const DEFAULT_PYTHON = `import numpy as np

# Bell state |Phi+> = (|00> + |11>) / sqrt(2)
H = np.array([[1, 1], [1, -1]]) / np.sqrt(2)
ket0 = np.array([1, 0])
plus = H @ ket0
state = np.kron(plus, ket0)

# Apply CNOT (control=q0, target=q1)
CNOT = np.array([
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 0, 1],
    [0, 0, 1, 0],
])
bell = CNOT @ state
probs = np.abs(bell) ** 2
for idx, p in enumerate(probs):
    print(f"|{idx:02b}> : {p:.4f}")
`;

export function PythonRunner() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState(DEFAULT_PYTHON);
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<string>("Idle (loads Pyodide only when Run is clicked)");
  const [running, setRunning] = useState(false);

  const workerRef = useRef<Worker | null>(null);
  const timerRef = useRef<number | null>(null);

  const spawnWorker = () => {
    const w = new Worker("/workers/pyodide-worker.js");
    workerRef.current = w;
    return w;
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      workerRef.current?.terminate();
    };
  }, []);

  const stopExecution = (reason = "Stopped by user (worker restarted).") => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
    setRunning(false);
    setStatus(reason);
  };

  const runCode = () => {
    if (running) return;
    setOutput("");
    setRunning(true);
    setStatus("Starting Web Worker...");

    const worker = workerRef.current ?? spawnWorker();
    const runId = Date.now();

    worker.onmessage = (e) => {
      if (e.data.id !== runId) return;
      if (e.data.type === "status") {
        setStatus(e.data.text);
      } else if (e.data.type === "result") {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        const combined = [e.data.stdout, e.data.stderr ? `[stderr]\n${e.data.stderr}` : ""]
          .filter(Boolean)
          .join("\n");
        setOutput(combined || "(no output)");
        setStatus("Completed");
        setRunning(false);
      }
    };

    // 15-second execution timeout terminates infinite loops cleanly
    timerRef.current = window.setTimeout(() => {
      stopExecution("Timed out after 15s (infinite loop terminated).");
    }, 15000);

    worker.postMessage({ id: runId, code });
  };

  return (
    <section
      className="rounded-lg border p-5"
      style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Browser Python Runner (Pyodide Web Worker)</h2>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Runs NumPy quantum linear algebra inside an isolated Web Worker. For full Qiskit
            notebooks, export your circuit code to{" "}
            <a
              href="https://colab.research.google.com/"
              target="_blank"
              rel="noreferrer"
              className="underline"
              style={{ color: "var(--accent-plum)" }}
            >
              Google Colab ↗
            </a>
            .
          </p>
        </div>

        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded px-3.5 py-2 text-xs font-semibold"
            style={{
              backgroundColor: "var(--accent-copper)",
              color: "var(--accent-copper-fg)",
            }}
          >
            Open Python Editor
          </button>
        )}
      </div>

      {open && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={running}
                onClick={runCode}
                className="flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
                style={{
                  backgroundColor: "var(--accent-copper)",
                  color: "var(--accent-copper-fg)",
                }}
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Run Python
              </button>

              <button
                type="button"
                disabled={!running}
                onClick={() => stopExecution()}
                className="flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                style={{ borderColor: "var(--border-strong)" }}
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                Stop
              </button>
            </div>

            <span className="font-code text-xs" style={{ color: "var(--accent-helium)" }}>
              {status}
            </span>
          </div>

          <textarea
            rows={12}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-label="Python code editor"
            className="w-full rounded border p-3 font-code text-xs"
            style={{
              borderColor: "var(--border-strong)",
              backgroundColor: "var(--bg-elevated)",
            }}
          />

          <div
            className="rounded border p-3 font-code text-xs whitespace-pre-wrap"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-frost)",
              minHeight: "64px",
            }}
          >
            {output || "Output will appear here."}
          </div>
        </div>
      )}
    </section>
  );
}
