"use client";

import { useState } from "react";
import { UPCOMING_EVENTS } from "@/lib/data/curriculum";

const FDP_SCHEDULE = [
  { day: "Day 1", topic: "Quantum Foundations, Linear Algebra & Dirac Notation" },
  { day: "Day 2", topic: "Single & Multi-Qubit Gates, Entanglement & OpenQASM" },
  { day: "Day 3", topic: "Quantum Algorithms: Deutsch-Jozsa, Grover & QFT" },
  { day: "Day 4", topic: "NISQ Noise, Error Mitigation & Variational Circuits (VQE/QAOA)" },
  { day: "Day 5", topic: "Post-Quantum Cryptography, Curriculum Design & Assessment" },
];

const BUDGET_ITEMS = [
  { item: "Resource Person Honorarium & Travel", amount: "₹20,000" },
  { item: "Workshop Kits, Lab Handouts & Certificates", amount: "₹12,000" },
  { item: "Hospitality & Working Lunch (5 Days)", amount: "₹8,000" },
  { item: "Contingency & Documentation", amount: "₹3,000" },
];

export default function EventsPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    designation: "",
    department: "",
    institution: "",
    consent: false,
  });
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

  const handleFdpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (!form.consent) {
      setStatusMsg({ type: "err", text: "Please provide consent to submit your registration." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${apiBase}/fdp/registrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "err", text: data.detail ?? "Registration failed. Please check your inputs." });
        return;
      }
      setStatusMsg({
        type: "ok",
        text: `Registration saved (ID #${data.id}) for ${data.email}.`,
      });
      setForm({
        name: "",
        email: "",
        phone: "",
        designation: "",
        department: "",
        institution: "",
        consent: false,
      });
    } catch {
      setStatusMsg({
        type: "err",
        text: "Could not reach the backend server. Your entered values have been kept.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6">
      <div>
        <p
          className="font-code text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--accent-helium)" }}
        >
          FDP Proposal & Academic Calendar
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Events & 5-Day Quantum Computing FDP</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          All unconfirmed event dates and resource person names remain marked pending until
          management approval and written consent are recorded.
        </p>
      </div>

      {/* Featured FDP Proposal + Registration Form */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div
          className="space-y-6 rounded-lg border p-6 lg:col-span-7"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
        >
          <div>
            <span className="font-code text-xs font-semibold" style={{ color: "var(--accent-copper)" }}>
              PROPOSED FDP · DATES TBD (PENDING MANAGEMENT APPROVAL)
            </span>
            <h2 className="mt-1 text-2xl font-semibold">
              5-Day Faculty Development Program: Quantum Computing Foundations
            </h2>
            <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
              <strong>Objectives:</strong> Equip engineering faculty to teach quantum computing
              fundamentals, design browser-based circuit labs, and mentor undergraduate research.
            </p>
            <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
              <strong>Target Audience:</strong> Faculty from IT, CSE, ECE, and Mathematics
              departments.
            </p>
            <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
              <strong>Resource Persons:</strong> Confirmed speaker list will be published only after
              written consent is obtained.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
              Day-Wise Schedule (Proposed)
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              {FDP_SCHEDULE.map((d) => (
                <li key={d.day}>
                  <span className="font-code font-semibold">{d.day}:</span> {d.topic}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
              Proposed Budget Breakdown (Total: ₹43,000)
            </h3>
            <div className="mt-2 overflow-x-auto rounded border" style={{ borderColor: "var(--border-subtle)" }}>
              <table className="w-full text-left text-xs">
                <tbody>
                  {BUDGET_ITEMS.map((b) => (
                    <tr key={b.item} className="border-b last:border-b-0" style={{ borderColor: "var(--border-subtle)" }}>
                      <td className="px-3 py-2">{b.item}</td>
                      <td className="px-3 py-2 text-right font-code font-semibold">{b.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 7-Field FDP Registration Form */}
        <div
          className="rounded-lg border p-6 lg:col-span-5"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
        >
          <h2 className="text-xl font-semibold">FDP Registration</h2>
          <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
            Data collected is used solely for FDP coordination and attendance certificates, and is
            deleted when no longer needed.
          </p>

          <form onSubmit={handleFdpSubmit} className="mt-4 space-y-3">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            />
            <input
              type="tel"
              required
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            />
            <input
              type="text"
              required
              placeholder="Designation (e.g. Assistant Professor)"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            />
            <input
              type="text"
              required
              placeholder="Department (e.g. IT)"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            />
            <input
              type="text"
              required
              placeholder="Institution"
              value={form.institution}
              onChange={(e) => setForm({ ...form, institution: e.target.value })}
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            />

            <label className="flex items-start gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={form.consent}
                onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                className="mt-0.5 h-4 w-4 accent-[#7C3AED]"
              />
              <span>
                I consent to MVSR Quantum Nexus storing my contact details for FDP coordination.
              </span>
            </label>

            {statusMsg && (
              <p
                role="status"
                className="text-xs font-semibold"
                style={{
                  color: statusMsg.type === "ok" ? "var(--accent-helium)" : "var(--accent-brass)",
                }}
              >
                {statusMsg.text}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
              style={{
                backgroundColor: "var(--accent-copper)",
                color: "var(--accent-copper-fg)",
              }}
            >
              {submitting ? "Submitting..." : "Submit FDP Registration"}
            </button>
          </form>
        </div>
      </section>

      {/* Other Proposed Events */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Proposed Talks, Workshops, Hackathon & Summit</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {UPCOMING_EVENTS.map((ev) => (
            <div
              key={ev.id}
              className="rounded-lg border p-5"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
            >
              <div className="flex items-center justify-between text-xs font-code">
                <span style={{ color: "var(--accent-copper)" }}>
                  {ev.type} · {ev.date}
                </span>
                <span style={{ color: "var(--accent-helium)" }}>{ev.status}</span>
              </div>
              <h3 className="mt-1 text-base font-semibold">{ev.title}</h3>
              <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                {ev.venue}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
