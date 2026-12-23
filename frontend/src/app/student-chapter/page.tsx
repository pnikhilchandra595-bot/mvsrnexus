"use client";

import { useState } from "react";
import { showToast } from "@/components/ToastHost";

const CHAPTER_ROLES = [
  { role: "Student President", status: "To be nominated", desc: "Leads chapter meetings, hackathon outreach, and inter-college coordination." },
  { role: "Vice President (Labs)", status: "To be nominated", desc: "Coordinates weekly Circuit Studio peer sessions and Qiskit study groups." },
  { role: "Technical Lead (QML & Algos)", status: "To be nominated", desc: "Maintains starter notebooks, GitHub repositories, and benchmark circuits." },
  { role: "Class Ambassador (IT-A / IT-B / IT-C)", status: "Open for Applications", desc: "Represents each section for workshops, hackathons, and study circles." },
];

export default function StudentChapterPage() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roll, setRoll] = useState("");
  const [roleApplied, setRoleApplied] = useState(CHAPTER_ROLES[3].role);
  const [statement, setStatement] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${apiBase}/chapter/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        applicant_name: name,
        applicant_email: email,
        roll_number: roll,
        role_applied: roleApplied,
        statement,
      }),
    });
    if (res.ok) {
      showToast("Student Chapter application submitted!");
      setName("");
      setEmail("");
      setRoll("");
      setStatement("");
    } else {
      showToast("Please check your application fields.");
    }
  };

  return (
    <div className="w-full space-y-8 px-4 py-8 sm:px-8 lg:px-10">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          MVSR IT Quantum Student Chapter (Proposed)
        </p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Student Chapter & Ambassadors</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Peer-led study circles, class ambassadors, and hackathon organizing team.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          {CHAPTER_ROLES.map((item) => (
            <div
              key={item.role}
              className="nexus-card rounded-lg border p-5"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
            >
              <span className="font-code text-[11px] font-semibold" style={{ color: "var(--accent-brass)" }}>
                {item.status}
              </span>
              <h2 className="mt-1 text-base font-semibold">{item.role}</h2>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="nexus-card space-y-3 rounded-lg border p-5 lg:col-span-5"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
        >
          <h2 className="text-lg font-semibold">Apply for Chapter Role</h2>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="w-full rounded border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
          />
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="College Email"
            className="w-full rounded border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
          />
          <input
            required
            value={roll}
            onChange={(e) => setRoll(e.target.value)}
            placeholder="Roll Number (e.g. 2451-22-737-...)"
            className="w-full rounded border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
          />
          <select
            value={roleApplied}
            onChange={(e) => setRoleApplied(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
          >
            {CHAPTER_ROLES.map((r) => (
              <option key={r.role} value={r.role}>{r.role}</option>
            ))}
          </select>
          <textarea
            required
            rows={3}
            value={statement}
            onChange={(e) => setStatement(e.target.value)}
            placeholder="Why do you want to join? (min 10 chars)"
            className="w-full rounded border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
          />
          <button
            type="submit"
            className="nexus-btn w-full rounded-md px-4 py-2 text-sm font-semibold"
            style={{ backgroundColor: "var(--accent-copper)", color: "var(--accent-copper-fg)" }}
          >
            Submit Application
          </button>
        </form>
      </div>
    </div>
  );
}
