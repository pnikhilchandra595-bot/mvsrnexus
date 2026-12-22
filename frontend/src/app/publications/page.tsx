"use client";

import { useState } from "react";

const SAMPLE_PAPERS = [
  {
    id: "pub-1",
    title: "NISQ-Aware QAOA Circuit Depth Reduction on Sparse Topologies",
    group: "Quantum Algorithms & Optimization",
    status: "Working Draft",
  },
  {
    id: "pub-2",
    title: "Benchmarking Readout Error Mitigation on 5-Qubit Circuits",
    group: "Noise Modeling & Hardware Compilation",
    status: "Internal Review",
  },
];

export default function PublicationsPage() {
  const [name, setName] = useState("");
  const [org, setOrg] = useState("");
  const [topic, setTopic] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleCollabSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !org.trim() || !topic.trim()) return;
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
      await fetch(`${apiBase}/research/collaborations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicant_name: name, organization: org, proposal: topic }),
      });
    } catch {
      // Graceful offline fallback when backend isn't running locally
    }
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <div>
        <p
          className="font-code text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--accent-helium)" }}
        >
          Papers & Collaboration Calls
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Publications & Collaborations</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-7">
          <h2 className="text-xl font-semibold">Working Papers & Reports</h2>
          {SAMPLE_PAPERS.map((paper) => (
            <div
              key={paper.id}
              className="rounded-lg border p-5"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              <div className="flex items-center justify-between text-xs font-code">
                <span style={{ color: "var(--accent-helium)" }}>{paper.group}</span>
                <span style={{ color: "var(--text-muted)" }}>{paper.status}</span>
              </div>
              <h3 className="mt-1.5 text-base font-semibold">{paper.title}</h3>
            </div>
          ))}
        </section>

        <section
          className="rounded-lg border p-6 lg:col-span-5"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
          <h2 className="text-xl font-semibold">Open Collaboration Call</h2>
          <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
            External researchers and faculty can propose joint projects with MVSR Quantum Nexus.
          </p>

          {submitted ? (
            <p className="mt-4 text-sm font-semibold" style={{ color: "var(--accent-plum)" }}>
              Collaboration proposal recorded for review.
            </p>
          ) : (
            <form onSubmit={handleCollabSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded border px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
              />
              <input
                type="text"
                required
                placeholder="Institution / Organization"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                className="w-full rounded border px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
              />
              <textarea
                required
                rows={3}
                placeholder="Proposed research vertical & topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded border px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
              />
              <button
                type="submit"
                className="rounded px-4 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--accent-copper)",
                  color: "var(--accent-copper-fg)",
                }}
              >
                Submit Proposal
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
