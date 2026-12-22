export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Institution & Governance
        </p>
        <h1 className="mt-1 text-3xl font-semibold">About MVSR Quantum Nexus</h1>
      </div>

      <section
        className="space-y-3 rounded-lg border p-6"
        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
      >
        <h2 className="text-xl font-semibold">Vision & Mission</h2>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Initiated by the Department of Information Technology at MVSR Engineering College,
          Hyderabad, MVSR Quantum Nexus aims to build undergraduate and faculty capacity in quantum
          computing, algorithms, and post-quantum security—progressing toward a dedicated Centre of
          Excellence.
        </p>
      </section>

      <section
        className="space-y-3 rounded-lg border p-6"
        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
      >
        <h2 className="text-xl font-semibold">Editorial & Content Governance</h2>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          All public curriculum modules, research briefs, and advisor listings follow a four-stage
          approval workflow: <span className="font-code">Draft → Submitted → Approved → Published</span>,
          reviewed by Faculty Coordinators, Head of Department, and Institutional Leadership.
        </p>
      </section>
    </div>
  );
}
