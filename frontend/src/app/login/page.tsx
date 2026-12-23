"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

const ROLES_MATRIX = [
  {
    value: "student",
    label: "Student",
    actions: "Register for events, join groups, track learning",
  },
  {
    value: "faculty",
    label: "Faculty",
    actions: "Lead projects, add papers, mentor",
  },
  {
    value: "coordinator",
    label: "Coordinator",
    actions: "Manage events and groups, submit content",
  },
  {
    value: "hod",
    label: "HoD",
    actions: "Approve department content",
  },
  {
    value: "principal",
    label: "Principal / Dean",
    actions: "Approve institutional content",
  },
  {
    value: "admin",
    label: "Administrator",
    actions: "Users, roles, settings",
  },
  {
    value: "external_researcher",
    label: "External researcher",
    actions: "Approved projects only",
  },
  {
    value: "judge",
    label: "Hackathon Judge",
    actions: "Score hackathon team submissions",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const body =
        mode === "login"
          ? { email, password }
          : { email, full_name: fullName, password, role };

      const res = await fetch(`${apiBase}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.detail ?? `Authentication failed (HTTP ${res.status}).`);
        setLoading(false);
        return;
      }

      localStorage.setItem("nexus_token", data.token);
      localStorage.setItem("nexus_user", JSON.stringify(data.user));
      window.dispatchEvent(new CustomEvent("nexus:auth-changed"));
      router.push(data.user.role === "admin" || data.user.role === "hod" ? "/admin" : "/dashboard");
    } catch {
      setError("Unable to reach authentication server. Start FastAPI on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-8 px-4 py-8 sm:px-8 lg:px-10">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Website Overview, Details & Quantum Cryostat Image */}
        <section
          className="nexus-card overflow-hidden rounded-xl border lg:col-span-7"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
          <div className="relative flex min-h-[260px] w-full flex-col justify-end overflow-hidden sm:min-h-[320px]">
            <img
              src="/images/quantum-cryostat-hero.jpg"
              alt="Quantum dilution refrigerator cryostat with glowing quantum interference waves"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="relative z-10 flex flex-col justify-end p-5 sm:p-6"
              style={{
                background:
                  "linear-gradient(180deg, rgba(10,17,40,0.22) 0%, rgba(10,17,40,0.9) 100%)",
              }}
            >
              <span
                className="inline-block w-fit rounded-full border px-3 py-0.5 font-code text-[11px] font-semibold uppercase tracking-wider"
                style={{
                  borderColor: "rgba(34, 211, 238, 0.45)",
                  backgroundColor: "rgba(10, 17, 40, 0.72)",
                  color: "#22d3ee",
                }}
              >
                Department of IT · MVSR Engineering College (Autonomous)
              </span>
              <h1 className="mt-2 text-2xl font-semibold text-white sm:text-4xl">
                MVSR Quantum Nexus
              </h1>
              <p className="mt-1 max-w-2xl text-xs text-slate-200 sm:text-sm">
                A unified quantum computing lab, curriculum portal, and research hub in Hyderabad—prepared
                as an institutional prototype in support of the QUANTUM 360 FDP initiative.
              </p>
            </div>
          </div>

          <div className="grid gap-3 p-5 sm:grid-cols-2">
            {[
              {
                kicker: "01 · Virtual Lab",
                title: "10-Qubit Circuit Studio & 3D Bloch Sphere",
                desc: "Build circuits interactively, inspect phase wheels, toggle NISQ noise, and export Qiskit / OpenQASM 2.0.",
              },
              {
                kicker: "02 · Execution & Labs",
                title: "In-Browser Python Runner & 4 Labs",
                desc: "Run NumPy quantum scripts safely in a Pyodide Web Worker and complete EXP-01 to EXP-04.",
              },
              {
                kicker: "03 · Programmes & Certs",
                title: "QUANTUM 360 FDP, Workshops & Hackathons",
                desc: "Seat-limited workshops, hackathon leaderboards, and public certificate code verification.",
              },
              {
                kicker: "04 · Academics & AI",
                title: "6-Stage Curriculum & AI Margin Assistant",
                desc: "9 proposed courses, 4 research verticals, digital library, and citation-grounded Q&A.",
              },
            ].map((item) => (
              <div
                key={item.kicker}
                className="rounded-lg border p-3.5"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              >
                <div className="font-code text-[11px] font-semibold" style={{ color: "var(--accent-helium)" }}>
                  {item.kicker}
                </div>
                <h2 className="mt-0.5 text-sm font-semibold">{item.title}</h2>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 border-t px-5 py-4" style={{ borderColor: "var(--border-subtle)" }}>
            <Link
              href="/advisory"
              className="comic-btn rounded px-4 py-2 text-xs no-underline"
              style={{ backgroundColor: "#22d3ee", color: "#09090b" }}
            >
              Advisory Body →
            </Link>
            <Link
              href="/organising-committee"
              className="comic-btn rounded px-4 py-2 text-xs no-underline"
              style={{ backgroundColor: "#facc15", color: "#09090b" }}
            >
              Organising Committee →
            </Link>
          </div>
        </section>

        {/* Right: Login / Register Card */}
        <section
          className="nexus-card rounded-xl border p-6 lg:col-span-5"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
          <p
            className="font-code text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--accent-helium)" }}
          >
            Portal Access
          </p>
          <h2 className="mt-1 text-2xl font-semibold">Sign In or Create Account</h2>
          <p className="mt-1 mb-4 text-xs" style={{ color: "var(--text-muted)" }}>
            Sign in with your institutional credentials to enter the full workspace.
          </p>
          <div className="mb-5 flex gap-2 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className="rounded px-3 py-1.5 text-xs font-semibold"
              style={{
                backgroundColor: mode === "login" ? "var(--accent-copper)" : "transparent",
                color: mode === "login" ? "var(--accent-copper-fg)" : "var(--text-teal)",
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className="rounded px-3 py-1.5 text-xs font-semibold"
              style={{
                backgroundColor: mode === "register" ? "var(--accent-copper)" : "transparent",
                color: mode === "register" ? "var(--accent-copper-fg)" : "var(--text-teal)",
              }}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold mb-1" htmlFor="fullName">
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. / Mr. / Ms. Full Name"
                  className="w-full rounded border px-3 py-2 text-sm"
                  style={{
                    borderColor: "var(--border-strong)",
                    backgroundColor: "var(--bg-elevated)",
                  }}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1" htmlFor="email">
                Institutional Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@mvsrec.edu.in"
                className="w-full rounded border px-3 py-2 text-sm"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded border px-3 py-2 text-sm"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              />
            </div>

            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold mb-1" htmlFor="role">
                  Role
                </label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded border px-3 py-2 text-sm"
                  style={{
                    borderColor: "var(--border-strong)",
                    backgroundColor: "var(--bg-elevated)",
                  }}
                >
                  {ROLES_MATRIX.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {error && (
              <p className="text-xs font-semibold" style={{ color: "var(--accent-brass)" }} role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
              style={{
                backgroundColor: "var(--accent-copper)",
                color: "var(--accent-copper-fg)",
              }}
            >
              {loading
                ? "Authenticating..."
                : mode === "login"
                ? "Sign In"
                : "Register & Sign In"}
            </button>
          </form>
        </section>

        {/* Role & Main Actions Table */}
        <section
          className="rounded-xl border p-6 lg:col-span-12"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
          <h2 className="text-xl font-semibold">Roles & Permissions</h2>
          <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
            Every request is verified on the server against your signed session role.
          </p>

          <div className="mt-4 overflow-x-auto rounded border" style={{ borderColor: "var(--border-subtle)" }}>
            <table className="w-full text-left text-sm">
              <thead style={{ backgroundColor: "var(--bg-elevated)" }}>
                <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
                  <th className="px-4 py-2.5 font-semibold">Role</th>
                  <th className="px-4 py-2.5 font-semibold">Main Actions</th>
                </tr>
              </thead>
              <tbody>
                {ROLES_MATRIX.map((r) => (
                  <tr
                    key={r.value}
                    className="border-b last:border-b-0"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <td className="px-4 py-2.5 font-semibold whitespace-nowrap">{r.label}</td>
                    <td className="px-4 py-2.5 text-xs" style={{ color: "var(--text-muted)" }}>
                      {r.actions}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
