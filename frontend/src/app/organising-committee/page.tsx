import { TornPaperDivider } from "@/components/TornPaperDivider";

interface CommitteeMember {
  name: string;
  initials: string;
  designation: string;
  organization: string;
  status: string;
  photoUrl?: string;
}

const ORGANISING_SUBGROUPS: Array<{
  name: string;
  accent: string;
  members: CommitteeMember[];
}> = [
  {
    name: "Patron & Institutional Leadership",
    accent: "#facc15",
    members: [
      {
        name: "Management & Principal",
        initials: "MP",
        designation: "Chief Patrons",
        organization: "MVSR Engineering College (Autonomous)",
        status: "Pending Management Approval",
      },
      {
        name: "Head of Department (IT)",
        initials: "HD",
        designation: "Forum & Programme Chair",
        organization: "Department of IT, MVSR",
        status: "Pending Formal Sign-Off",
      },
    ],
  },
  {
    name: "Conveners & Program Chairs",
    accent: "#22d3ee",
    members: [
      {
        name: "IT Faculty Coordinators",
        initials: "FC",
        designation: "Conveners · QUANTUM 360 & Workshops",
        organization: "Department of IT, MVSR",
        status: "Proposed",
      },
      {
        name: "Technical Program Committee",
        initials: "TP",
        designation: "Paper Review & Track Chairs",
        organization: "Department of IT & Allied Depts, MVSR",
        status: "To be nominated",
      },
    ],
  },
  {
    name: "Publication, Web & Student Logistics",
    accent: "#ec4899",
    members: [
      {
        name: "Web & Virtual Lab Team",
        initials: "WL",
        designation: "Portal, Simulator & Registration Systems",
        organization: "MVSR Quantum Nexus Team",
        status: "Proposed",
      },
      {
        name: "Student Chapter Leads",
        initials: "SC",
        designation: "Hospitality, Publicity & Hackathon Ops",
        organization: "MVSR IT Student Chapter (Proposed)",
        status: "To be nominated",
      },
    ],
  },
];

export default function OrganisingCommitteePage() {
  return (
    <div className="w-full space-y-0">
      <section
        className="halftone-bg px-4 py-10 text-white sm:px-8 lg:px-10"
        style={{ background: "linear-gradient(135deg, #060813 0%, #3b0764 100%)" }}
      >
        <p className="font-code text-xs font-bold uppercase tracking-widest text-amber-300">
          MVSR Institutional &amp; Department Team
        </p>
        <h1 className="mt-1 text-4xl text-white sm:text-5xl">
          Organising <span style={{ color: "#facc15" }}>Committee</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-200">
          Institutional leadership, faculty conveners, technical program committee, and student
          operations subgroups.
        </p>
      </section>
      <TornPaperDivider fill="var(--bg-frost)" className="-mt-5 sm:-mt-7" />

      <div className="w-full space-y-8 px-4 py-8 sm:px-8 lg:px-10">
        {ORGANISING_SUBGROUPS.map((sub) => (
          <section key={sub.name} className="space-y-4">
            <div className="border-b-2 pb-1.5" style={{ borderColor: sub.accent }}>
              <h2 className="text-2xl">{sub.name}</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sub.members.map((m, idx) => (
                <div
                  key={`${sub.name}-${idx}`}
                  className="nexus-card flex items-start gap-4 rounded-lg border p-4"
                  style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
                >
                  <div
                    className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-black font-code text-lg font-bold shadow-[3px_3px_0_#7c3aed]"
                    style={{ backgroundColor: sub.accent, color: "#09090b" }}
                  >
                    {m.photoUrl ? (
                      <img src={m.photoUrl} alt={m.name} className="h-full w-full object-cover" />
                    ) : (
                      <span>{m.initials}</span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <span
                      className="inline-block rounded-full border px-2 py-0.5 font-code text-[10px] font-bold uppercase"
                      style={{ borderColor: "var(--border-strong)", color: "var(--accent-brass)" }}
                    >
                      {m.status}
                    </span>
                    <h3 className="text-base font-bold leading-snug">{m.name}</h3>
                    <p className="text-xs font-medium" style={{ color: "var(--accent-helium)" }}>
                      {m.designation}
                    </p>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {m.organization}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
