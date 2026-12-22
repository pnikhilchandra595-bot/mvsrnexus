"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface StoredUser {
  id: number;
  email: string;
  full_name: string;
  role: string;
}

const ROLE_ACTIONS: Record<string, { label: string; actions: string[]; primaryHref: string; primaryText: string }> = {
  student: {
    label: "Student",
    actions: ["Register for events", "Join research groups", "Track learning progress"],
    primaryHref: "/learn",
    primaryText: "Continue Learning Map →",
  },
  faculty: {
    label: "Faculty",
    actions: ["Lead research projects", "Add papers & notes", "Mentor student teams"],
    primaryHref: "/publications",
    primaryText: "Submit Paper / Project →",
  },
  coordinator: {
    label: "Coordinator",
    actions: ["Manage events & groups", "Submit content drafts", "Review FDP registrations"],
    primaryHref: "/admin",
    primaryText: "Open Coordinator Queue →",
  },
  hod: {
    label: "HoD",
    actions: ["Approve department content", "Review faculty proposals"],
    primaryHref: "/admin",
    primaryText: "Open Approval Queue →",
  },
  principal: {
    label: "Principal / Dean",
    actions: ["Approve institutional content", "Approve external advisors"],
    primaryHref: "/admin",
    primaryText: "Open Institutional Approvals →",
  },
  admin: {
    label: "Administrator",
    actions: ["Manage users, roles, and settings", "Export FDP registrations CSV"],
    primaryHref: "/admin",
    primaryText: "Open Admin Portal →",
  },
  external_researcher: {
    label: "External researcher",
    actions: ["Access approved collaborative projects only"],
    primaryHref: "/research",
    primaryText: "View Approved Projects →",
  },
};

export default function DashboardPage() {
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("nexus_user");
      if (raw) setUser(JSON.parse(raw));
    } catch {
      setUser(null);
    }
  }, []);

  const roleMeta = user ? ROLE_ACTIONS[user.role] ?? ROLE_ACTIONS.student : null;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
            Member Portal
          </p>
          <h1 className="mt-1 text-3xl font-semibold">
            {user ? `Welcome, ${user.full_name}` : "Dashboard"}
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            {roleMeta
              ? `Signed in as ${roleMeta.label} (${user?.email})`
              : "Sign in to see your role-specific actions, saved circuits, and registrations."}
          </p>
        </div>

        {!user && (
          <Link
            href="/login"
            className="rounded px-4 py-2 text-xs font-semibold no-underline"
            style={{
              backgroundColor: "var(--accent-copper)",
              color: "var(--accent-copper-fg)",
            }}
          >
            Sign In
          </Link>
        )}
      </div>

      {roleMeta && (
        <section
          className="rounded-lg border p-5"
          style={{ borderColor: "var(--accent-helium)", backgroundColor: "var(--bg-surface)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-code text-xs font-semibold" style={{ color: "var(--accent-helium)" }}>
                Role Workspace: {roleMeta.label}
              </span>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {roleMeta.actions.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
            <Link
              href={roleMeta.primaryHref}
              className="rounded px-4 py-2 text-xs font-semibold no-underline"
              style={{
                backgroundColor: "var(--accent-copper)",
                color: "var(--accent-copper-fg)",
              }}
            >
              {roleMeta.primaryText}
            </Link>
          </div>
        </section>
      )}

      <div className="grid gap-5 md:grid-cols-3">
        <div
          className="rounded-lg border p-5"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
        >
          <p className="text-xs font-semibold uppercase" style={{ color: "var(--text-muted)" }}>
            Next Lesson
          </p>
          <h2 className="mt-1 text-lg font-semibold">Stage 3: Entanglement & Bell Pairs</h2>
          <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
            45% completed · CNOT & tensor products
          </p>
          <Link
            href="/learn#stage-3"
            className="mt-4 inline-block text-xs font-semibold underline"
            style={{ color: "var(--accent-plum)" }}
          >
            Resume lesson →
          </Link>
        </div>

        <div
          className="rounded-lg border p-5"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
        >
          <p className="text-xs font-semibold uppercase" style={{ color: "var(--text-muted)" }}>
            Saved Circuits
          </p>
          <h2 className="mt-1 text-lg font-semibold">Bell State |Φ+⟩ & GHZ-3</h2>
          <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
            Ready to simulate or export to Qiskit
          </p>
          <Link
            href="/lab?preset=bell"
            className="mt-4 inline-block text-xs font-semibold underline"
            style={{ color: "var(--accent-plum)" }}
          >
            Open in Circuit Studio →
          </Link>
        </div>

        <div
          className="rounded-lg border p-5"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
        >
          <p className="text-xs font-semibold uppercase" style={{ color: "var(--text-muted)" }}>
            FDP Proposal
          </p>
          <h2 className="mt-1 text-lg font-semibold">5-Day Quantum Computing FDP</h2>
          <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
            Dates TBD (Pending Approval) · Registration Open
          </p>
          <Link
            href="/events"
            className="mt-4 inline-block text-xs font-semibold underline"
            style={{ color: "var(--accent-plum)" }}
          >
            View FDP & Register →
          </Link>
        </div>
      </div>
    </div>
  );
}
