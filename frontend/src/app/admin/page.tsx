"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface FdpReg {
  id: number;
  name: string;
  email: string;
  phone: string;
  designation: string;
  department: string;
  institution: string;
  status: string;
}

type ApprovalStatus = "Draft" | "Submitted" | "Approved" | "Published";

interface QueueItem {
  id: string;
  title: string;
  author: string;
  role: string;
  status: ApprovalStatus;
}

const INITIAL_QUEUE: QueueItem[] = [
  {
    id: "q1",
    title: "Stage 4: Grover Amplitude Amplification Notes",
    author: "Dr. B. Faculty",
    role: "Faculty",
    status: "Submitted",
  },
  {
    id: "q2",
    title: "FDP 5-Day Schedule & ₹43,000 Budget Proposal",
    author: "IT Coordinator",
    role: "Coordinator",
    status: "Approved",
  },
  {
    id: "q3",
    title: "BB84 Eavesdropper Lab Worksheet",
    author: "Security Group",
    role: "External researcher",
    status: "Draft",
  },
];

export default function AdminPage() {
  const [queue, setQueue] = useState<QueueItem[]>(INITIAL_QUEUE);
  const [registrations, setRegistrations] = useState<FdpReg[]>([]);
  const [authError, setAuthError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

  useEffect(() => {
    const t = localStorage.getItem("nexus_token");
    setToken(t);
    if (!t) {
      setAuthError("Sign in as Administrator, Coordinator, or HoD to view FDP registrations.");
      return;
    }

    fetch(`${apiBase}/fdp/registrations`, {
      headers: { Authorization: `Bearer ${t}` },
      credentials: "include",
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setAuthError(data.detail ?? "Admin/Coordinator access required.");
          return;
        }
        setRegistrations(await res.json());
        setAuthError(null);
      })
      .catch(() => setAuthError("Backend not reachable on port 8000."));
  }, [apiBase]);

  const handleDownloadCsv = async () => {
    if (!token) return;
    const res = await fetch(`${apiBase}/fdp/registrations.csv`, {
      headers: { Authorization: `Bearer ${token}` },
      credentials: "include",
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fdp_registrations.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const advanceStatus = (id: string) => {
    const order: ApprovalStatus[] = ["Draft", "Submitted", "Approved", "Published"];
    setQueue((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const idx = order.indexOf(item.status);
        const next = order[Math.min(idx + 1, order.length - 1)];
        return { ...item, status: next };
      })
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Governance & FDP Administration
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Admin & Approval Queue</h1>
      </div>

      {/* FDP Registrations Table */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">FDP Registrations</h2>
          <button
            type="button"
            disabled={!token || registrations.length === 0}
            onClick={handleDownloadCsv}
            className="rounded px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
            style={{
              backgroundColor: "var(--accent-copper)",
              color: "var(--accent-copper-fg)",
            }}
          >
            Download CSV
          </button>
        </div>

        {authError ? (
          <div
            className="rounded-lg border p-4 text-sm"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <p>{authError}</p>
            <Link
              href="/login"
              className="mt-2 inline-block text-xs font-semibold underline"
              style={{ color: "var(--accent-plum)" }}
            >
              Go to Sign In →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border" style={{ borderColor: "var(--border-subtle)" }}>
            <table className="w-full text-left text-xs">
              <thead style={{ backgroundColor: "var(--bg-surface)" }}>
                <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
                  <th className="px-3 py-2.5 font-semibold">Name</th>
                  <th className="px-3 py-2.5 font-semibold">Email</th>
                  <th className="px-3 py-2.5 font-semibold">Designation</th>
                  <th className="px-3 py-2.5 font-semibold">Department</th>
                  <th className="px-3 py-2.5 font-semibold">Institution</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody style={{ backgroundColor: "var(--bg-elevated)" }}>
                {registrations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-4 text-center" style={{ color: "var(--text-muted)" }}>
                      No FDP registrations recorded yet.
                    </td>
                  </tr>
                ) : (
                  registrations.map((r) => (
                    <tr key={r.id} className="border-b last:border-b-0" style={{ borderColor: "var(--border-subtle)" }}>
                      <td className="px-3 py-2.5 font-medium">{r.name}</td>
                      <td className="px-3 py-2.5 font-code">{r.email}</td>
                      <td className="px-3 py-2.5">{r.designation}</td>
                      <td className="px-3 py-2.5">{r.department}</td>
                      <td className="px-3 py-2.5">{r.institution}</td>
                      <td className="px-3 py-2.5 font-code">{r.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Content Approval Queue */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Content Approval Queue (Prototype)</h2>
        <div className="overflow-x-auto rounded-lg border" style={{ borderColor: "var(--border-subtle)" }}>
          <table className="w-full text-left text-sm">
            <thead style={{ backgroundColor: "var(--bg-surface)" }}>
              <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
                <th className="px-4 py-3 font-semibold">Title</th>
                <th className="px-4 py-3 font-semibold">Author</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody style={{ backgroundColor: "var(--bg-elevated)" }}>
              {queue.map((item) => (
                <tr key={item.id} className="border-b last:border-b-0" style={{ borderColor: "var(--border-subtle)" }}>
                  <td className="px-4 py-3 font-medium">{item.title}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>
                    {item.author} ({item.role})
                  </td>
                  <td className="px-4 py-3 font-code text-xs">{item.status}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={item.status === "Published"}
                      onClick={() => advanceStatus(item.id)}
                      className="rounded px-3 py-1 text-xs font-semibold disabled:opacity-40"
                      style={{
                        backgroundColor: "var(--accent-copper)",
                        color: "var(--accent-copper-fg)",
                      }}
                    >
                      {item.status === "Published" ? "Live" : "Advance Stage"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
