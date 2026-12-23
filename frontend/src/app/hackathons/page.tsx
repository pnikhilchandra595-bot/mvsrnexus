"use client";

import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import { showToast } from "@/components/ToastHost";

interface TeamRow {
  id: number;
  team_name: string;
  problem_statement: string;
  members: string[];
  submission_url: string;
  submission_notes: string;
  score: number | null;
  judge_email: string | null;
}

const PROBLEM_STATEMENTS = [
  "QAOA for Campus Timetable & Route Optimization",
  "Quantum Kernel Classifier for Healthcare Diagnostics",
  "Post-Quantum TLS Handshake Benchmark",
  "3-Qubit Error Mitigation Circuit Explorer",
];

export default function HackathonsPage() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [teamName, setTeamName] = useState("");
  const [problem, setProblem] = useState(PROBLEM_STATEMENTS[0]);
  const [membersText, setMembersText] = useState("");
  const [submitUrls, setSubmitUrls] = useState<Record<number, string>>({});
  const [scores, setScores] = useState<Record<number, string>>({});
  const [role, setRole] = useState("student");

  const load = async () => {
    try {
      const res = await fetch(`${apiBase}/hackathons`);
      if (res.ok) {
        const data = await res.json();
        setTeams(data.teams ?? []);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
    try {
      const raw = localStorage.getItem("nexus_user");
      if (raw) setRole(JSON.parse(raw).role ?? "student");
    } catch {
      // ignore
    }
  }, []);

  const canScore = ["judge", "admin", "faculty", "coordinator"].includes(role);

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("nexus_token") ?? "";
    const members = membersText.split(",").map((m) => m.trim()).filter(Boolean);
    const res = await fetch(`${apiBase}/hackathons/teams`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      credentials: "include",
      body: JSON.stringify({
        team_name: teamName,
        problem_statement: problem,
        members: members.length > 0 ? members : ["Team Lead"],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.detail ?? "Team registration failed.");
      return;
    }
    showToast(`Team "${data.team_name}" registered!`);
    setTeamName("");
    setMembersText("");
    load();
  };

  const handleSubmitProject = async (teamId: number) => {
    const url = submitUrls[teamId]?.trim();
    if (!url) return;
    const token = localStorage.getItem("nexus_token") ?? "";
    const res = await fetch(`${apiBase}/hackathons/teams/${teamId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      credentials: "include",
      body: JSON.stringify({ submission_url: url, submission_notes: "Submitted via Portal" }),
    });
    if (res.ok) {
      showToast("Project submission saved!");
      load();
    }
  };

  const handleScore = async (teamId: number) => {
    const val = Number(scores[teamId]);
    if (Number.isNaN(val) || val < 0 || val > 100) {
      showToast("Score must be 0–100.");
      return;
    }
    const token = localStorage.getItem("nexus_token") ?? "";
    const res = await fetch(`${apiBase}/hackathons/teams/${teamId}/score`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      credentials: "include",
      body: JSON.stringify({ score: val }),
    });
    if (res.ok) {
      showToast(`Scored ${val}/100`);
      load();
    }
  };

  return (
    <div className="w-full space-y-8 px-4 py-8 sm:px-8 lg:px-10">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Qiskit Fall Fest & MVSR Quantum Sprint
        </p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Hackathons & Leaderboard</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Form teams, pick a quantum challenge, submit repository links, and track judge scores live.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Team Registration */}
        <form
          onSubmit={handleCreateTeam}
          className="nexus-card space-y-4 rounded-lg border p-5 lg:col-span-5"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
        >
          <h2 className="text-lg font-semibold">Register Hackathon Team</h2>
          <label className="block text-xs font-medium">
            Team Name
            <input
              required
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g. Entangled Tigers"
              className="mt-1 w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            />
          </label>
          <label className="block text-xs font-medium">
            Problem Statement
            <select
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              className="mt-1 w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            >
              {PROBLEM_STATEMENTS.map((ps) => (
                <option key={ps} value={ps}>{ps}</option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium">
            Members (comma-separated)
            <input
              required
              value={membersText}
              onChange={(e) => setMembersText(e.target.value)}
              placeholder="Ananya, Karthik, Priya"
              className="mt-1 w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            />
          </label>
          <button
            type="submit"
            className="nexus-btn w-full rounded-md px-4 py-2 text-sm font-semibold"
            style={{ backgroundColor: "var(--accent-copper)", color: "var(--accent-copper-fg)" }}
          >
            Register Team
          </button>
        </form>

        {/* Leaderboard & Submissions */}
        <div
          className="nexus-card space-y-4 rounded-lg border p-5 lg:col-span-7"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
        >
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Trophy className="h-5 w-5" style={{ color: "var(--accent-brass)" }} />
              Live Leaderboard ({teams.length} Teams)
            </h2>
          </div>

          {teams.length === 0 ? (
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              No teams registered yet. Register the first team on the left!
            </p>
          ) : (
            <div className="space-y-3">
              {teams.map((t, idx) => (
                <div
                  key={t.id}
                  className="rounded-lg border p-4"
                  style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-code text-xs font-bold" style={{ color: "var(--accent-helium)" }}>
                        #{idx + 1}
                      </span>{" "}
                      <span className="font-semibold">{t.team_name}</span>
                      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                        {t.problem_statement} · Members: {t.members.join(", ")}
                      </p>
                    </div>
                    <span
                      className="rounded-full px-3 py-1 font-code text-xs font-bold"
                      style={{
                        backgroundColor: "var(--bg-surface)",
                        color: t.score !== null ? "var(--accent-brass)" : "var(--text-muted)",
                      }}
                    >
                      {t.score !== null ? `${t.score} / 100` : "Unscored"}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {t.submission_url ? (
                      <a
                        href={t.submission_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-code text-xs underline"
                        style={{ color: "var(--accent-helium)" }}
                      >
                        {t.submission_url}
                      </a>
                    ) : (
                      <>
                        <input
                          value={submitUrls[t.id] ?? ""}
                          onChange={(e) => setSubmitUrls((s) => ({ ...s, [t.id]: e.target.value }))}
                          placeholder="https://github.com/..."
                          className="flex-1 rounded border px-2.5 py-1 text-xs"
                          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
                        />
                        <button
                          type="button"
                          onClick={() => handleSubmitProject(t.id)}
                          className="rounded border px-2.5 py-1 text-xs font-semibold"
                          style={{ borderColor: "var(--accent-helium)", color: "var(--accent-helium)" }}
                        >
                          Submit Link
                        </button>
                      </>
                    )}

                    {canScore && (
                      <div className="ml-auto flex items-center gap-1.5">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          placeholder="0-100"
                          value={scores[t.id] ?? ""}
                          onChange={(e) => setScores((s) => ({ ...s, [t.id]: e.target.value }))}
                          className="w-20 rounded border px-2 py-1 text-xs"
                          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                        />
                        <button
                          type="button"
                          onClick={() => handleScore(t.id)}
                          className="rounded px-2.5 py-1 text-xs font-semibold"
                          style={{ backgroundColor: "var(--accent-brass)", color: "#12302F" }}
                        >
                          Score
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
