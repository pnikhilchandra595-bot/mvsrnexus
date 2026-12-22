"use client";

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
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <p
          className="font-code text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--accent-helium)" }}
        >
          Portal Access
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Sign In to MVSR Quantum Nexus</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Public visitors can browse lessons, run simulations, and register for the FDP without
          signing in. Sign in to access role-based workflows.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Login / Register Card */}
        <section
          className="rounded-lg border p-6 lg:col-span-5"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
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
          className="rounded-lg border p-6 lg:col-span-7"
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
