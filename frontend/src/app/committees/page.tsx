const COMMITTEES = [
  { name: "Curriculum & Academic Committee", status: "Proposed", lead: "To be nominated", scope: "Designs credit electives, honours tracks, and lab rubrics." },
  { name: "FDP & Faculty Training Committee", status: "Proposed", lead: "To be nominated", scope: "Organizes the 5-day QUANTUM 360 FDP and hands-on clinics." },
  { name: "Research & Publications Committee", status: "Proposed", lead: "To be nominated", scope: "Reviews working papers, patents, and conference submissions." },
  { name: "Virtual Lab & Simulator Committee", status: "Proposed", lead: "To be nominated", scope: "Maintains Circuit Studio, Pyodide runner, and lab experiments." },
  { name: "Hackathon & Coding Club Committee", status: "Proposed", lead: "To be nominated", scope: "Runs Qiskit Fall Fest, problem statements, and judging." },
  { name: "Industry & MoU Liaison Committee", status: "Proposed", lead: "To be nominated", scope: "Coordinates internships, expert talks, and industry projects." },
  { name: "Digital Library & Content Committee", status: "Proposed", lead: "To be nominated", scope: "Curates verified textbooks, slides, and video links." },
  { name: "Student Chapter Advisory Committee", status: "Proposed", lead: "To be nominated", scope: "Mentors student presidents, leads, and class ambassadors." },
  { name: "Ethics, Privacy & Audit Committee", status: "Proposed", lead: "To be nominated", scope: "Ensures DPDP Act compliance, citation integrity, and approvals." },
];

export default function CommitteesPage() {
  return (
    <div className="w-full space-y-8 px-4 py-8 sm:px-8 lg:px-10">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Governance Structure (Proposed)
        </p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Nine Operational Committees</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Proposed committee structure for MVSR Quantum Nexus; appointments are subject to management approval.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COMMITTEES.map((c, idx) => (
          <div
            key={c.name}
            className="nexus-card rounded-lg border p-5"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <div className="flex items-center justify-between text-xs font-code">
              <span style={{ color: "var(--accent-helium)" }}>0{idx + 1}</span>
              <span
                className="rounded-full border px-2 py-0.5"
                style={{ borderColor: "var(--border-strong)", color: "var(--accent-brass)" }}
              >
                {c.status}
              </span>
            </div>
            <h2 className="mt-2 text-base font-semibold">{c.name}</h2>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {c.scope}
            </p>
            <p className="mt-3 font-code text-[11px]" style={{ color: "var(--text-muted)" }}>
              Chair: {c.lead}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
