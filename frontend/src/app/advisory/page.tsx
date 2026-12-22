export default function AdvisoryPage() {
  const governanceRoles = [
    {
      role: "Institutional Patronage",
      scope: "Management, Principal & Dean — approves institutional policy, partnerships, and Centre of Excellence roadmap.",
      status: "Pending Management Approval",
    },
    {
      role: "Departmental Oversight",
      scope: "Head of Department (IT) — approves curriculum modules, lab experiments, and faculty allocations.",
      status: "Pending Formal Sign-Off",
    },
    {
      role: "External Academic & Industry Advisory Board",
      scope: "Researchers from Indian and global quantum institutes guiding research verticals and internships.",
      status: "Pending Written Consent",
    },
    {
      role: "Faculty & Student Coordinators",
      scope: "Day-to-day execution of FDPs, workshops, study circles, and virtual lab maintenance.",
      status: "Proposed",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <p
          className="font-code text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--accent-helium)" }}
        >
          Governance & Ethics
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Advisory Body</h1>
        <p className="mt-2 max-w-2xl text-sm" style={{ color: "var(--text-muted)" }}>
          Per institutional governance policy, individual advisor names, photos, and external
          affiliations are published only after written consent and management approval are
          recorded.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {governanceRoles.map((item) => (
          <section
            key={item.role}
            className="rounded-lg border p-5"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-surface)",
            }}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-code font-semibold" style={{ color: "var(--accent-helium)" }}>
                Committee Tier
              </span>
              <span className="font-code" style={{ color: "var(--accent-copper)" }}>
                {item.status}
              </span>
            </div>
            <h2 className="mt-2 text-lg font-semibold">{item.role}</h2>
            <p className="mt-1.5 text-sm" style={{ color: "var(--text-muted)" }}>
              {item.scope}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
