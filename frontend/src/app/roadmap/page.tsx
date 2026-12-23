const ROADMAP_PHASES = [
  {
    phase: "Phase 1 · Prototype & FDP Foundation",
    status: "Completed",
    items: [
      "10-Qubit Circuit Studio, Bloch Sphere & Pyodide Python Runner",
      "6-Stage Curriculum, 9 Proposed Courses & AI Margin Assistant",
      "QUANTUM 360 5-Day FDP Proposal & Registration",
    ],
  },
  {
    phase: "Phase 2 · College-Wide Activities & Verification",
    status: "Completed",
    items: [
      "Departments & Clubs pages with scoped coordinator permissions",
      "Unified Registration Engine & My Registrations hub",
      "Workshops, Hackathons Leaderboard & Public Certificate Verification",
    ],
  },
  {
    phase: "Phase 3 · Institutional Rollout & Governance",
    status: "Proposed",
    items: [
      "Faculty & Management approval of advisory boards & 9 committees",
      "Student Chapter elections and class ambassador onboarding",
      "Production PostgreSQL, email OTP verification & CampX SSO adapter",
    ],
  },
  {
    phase: "Phase 4 · Research & External Collaborations",
    status: "Planned",
    items: [
      "Indian NQM / C-DAC QSim & industry MoU joint projects",
      "Annual Quantum Symposium & Working Paper Archive",
      "Isolated server-side Qiskit Aer container runner",
    ],
  },
];

export default function RoadmapPage() {
  return (
    <div className="w-full space-y-8 px-4 py-8 sm:px-8 lg:px-10">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Development Stages
        </p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Platform Roadmap</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Phased rollout from the IT Department FDP prototype to a full MVSR College-wide quantum & activities hub.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {ROADMAP_PHASES.map((p) => (
          <div
            key={p.phase}
            className="nexus-card rounded-lg border p-5"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <span className="font-code text-xs font-semibold" style={{ color: "var(--accent-brass)" }}>
              {p.status}
            </span>
            <h2 className="mt-1 text-lg font-semibold">{p.phase}</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm" style={{ color: "var(--text-muted)" }}>
              {p.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
