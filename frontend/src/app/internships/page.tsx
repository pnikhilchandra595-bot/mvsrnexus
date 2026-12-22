"use client";

import { useState } from "react";

const TRACKS = [
  {
    id: "tr-1",
    title: "Quantum Algorithms & QAOA Track",
    duration: "8 Weeks (Proposed)",
    prereq: "Stages 1–3 on Learning Map + Python/NumPy",
  },
  {
    id: "tr-2",
    title: "Post-Quantum Security & BB84 Lab Track",
    duration: "6 Weeks (Proposed)",
    prereq: "Discrete Math + Computer Networks",
  },
  {
    id: "tr-3",
    title: "Quantum Machine Learning Track",
    duration: "8 Weeks (Proposed)",
    prereq: "Linear Algebra + PyTorch / PennyLane",
  },
];

export default function InternshipsPage() {
  const [selectedTrack, setSelectedTrack] = useState(TRACKS[0].title);
  const [name, setName] = useState("");
  const [roll, setRoll] = useState("");
  const [applied, setApplied] = useState(false);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !roll.trim()) return;
    setApplied(true);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Student Research Tracks
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Internships & Mentorship</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Proposed undergraduate research tracks mentored by Department of IT faculty.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {TRACKS.map((t) => (
            <div
              key={t.id}
              className="rounded-lg border p-5"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
            >
              <div className="flex items-center justify-between text-xs font-code">
                <span style={{ color: "var(--accent-helium)" }}>{t.duration}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTrack(t.title);
                    setApplied(false);
                  }}
                  className="underline"
                  style={{ color: "var(--accent-plum)" }}
                >
                  Select track
                </button>
              </div>
              <h2 className="mt-1 text-lg font-semibold">{t.title}</h2>
              <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                Prerequisites: {t.prereq}
              </p>
            </div>
          ))}
        </div>

        <section
          className="rounded-lg border p-6 lg:col-span-5"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
        >
          <h2 className="text-xl font-semibold">Express Interest</h2>
          <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
            Selected track: <span className="font-semibold">{selectedTrack}</span>
          </p>

          {applied ? (
            <p className="mt-4 text-sm font-semibold" style={{ color: "var(--accent-helium)" }}>
              Interest recorded for {name} ({roll}). Faculty coordinators will review after
              management approval.
            </p>
          ) : (
            <form onSubmit={handleApply} className="mt-4 space-y-3">
              <input
                type="text"
                required
                placeholder="Student Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded border px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
              />
              <input
                type="text"
                required
                placeholder="MVSR Roll Number (e.g. 2451-22-737-001)"
                value={roll}
                onChange={(e) => setRoll(e.target.value)}
                className="w-full rounded border px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
              />
              <button
                type="submit"
                className="w-full rounded px-4 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--accent-copper)",
                  color: "var(--accent-copper-fg)",
                }}
              >
                Submit Application
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
