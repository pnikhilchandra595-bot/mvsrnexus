import Link from "next/link";
import { TornPaperDivider } from "@/components/TornPaperDivider";

const CONFERENCE_TRACKS = [
  {
    code: "TRACK 01",
    title: "Quantum Algorithms & Complexity",
    desc: "Grover, QAOA, VQE, fault-tolerant subroutines, and benchmark circuit synthesis.",
  },
  {
    code: "TRACK 02",
    title: "Quantum Machine Learning (QML)",
    desc: "Variational quantum classifiers, quantum kernels, and hybrid classical-quantum pipelines.",
  },
  {
    code: "TRACK 03",
    title: "Post-Quantum Cryptography & QKD",
    desc: "NIST PQC standards, lattice-based schemes, BB84/E91 protocols, and network security.",
  },
  {
    code: "TRACK 04",
    title: "Quantum Hardware, Cryogenics & Control",
    desc: "Superconducting qubits, dilution refrigerators, FPGA pulse control, and NISQ mitigation.",
  },
];

const IMPORTANT_DATES = [
  { milestone: "Call for Papers & Abstracts Open", date: "Proposed · Pending Approval" },
  { milestone: "Full Paper Submission Deadline", date: "Proposed · To be announced" },
  { milestone: "Acceptance Notification", date: "Proposed · To be announced" },
  { milestone: "Conference & Keynote Sessions", date: "Proposed · MVSR Campus, Hyderabad" },
];

export default function ConferencePage() {
  return (
    <div className="w-full space-y-0">
      <section
        className="halftone-bg px-4 py-12 text-white sm:px-8 lg:px-10"
        style={{ background: "linear-gradient(135deg, #060813 0%, #4c1d95 55%, #831843 100%)" }}
      >
        <span className="inline-block rounded-full border border-amber-400/50 bg-black/50 px-3 py-1 font-code text-[11px] font-bold uppercase tracking-widest text-amber-300">
          PROPOSED CONFERENCE · DEPARTMENT OF IT, MVSR
        </span>
        <h1 className="mt-3 text-4xl text-white sm:text-6xl">
          MVSR QUANTUM <span style={{ color: "#facc15" }}>SYMPOSIUM</span> &amp;{" "}
          <span style={{ color: "#22d3ee" }}>CONFERENCE</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-200 sm:text-base">
          International &amp; National Conference on Quantum Computing, Post-Quantum Security, and
          Hybrid AI — bringing together academia, national labs, and industry.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/advisory"
            className="comic-btn rounded px-5 py-2.5 text-sm no-underline"
            style={{ backgroundColor: "#facc15", color: "#09090b" }}
          >
            View Advisory &amp; Organising Committee →
          </Link>
          <Link
            href="/my-registrations"
            className="comic-btn rounded px-5 py-2.5 text-sm text-white no-underline"
            style={{ backgroundColor: "#7c3aed" }}
          >
            Registrations Hub ↗
          </Link>
        </div>
      </section>
      <TornPaperDivider fill="var(--bg-frost)" className="-mt-5 sm:-mt-7" />

      <div className="w-full space-y-10 px-4 py-8 sm:px-8 lg:px-10">
        {/* Tracks */}
        <section className="space-y-4">
          <h2 className="text-3xl">Call for Papers · Technical Tracks</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CONFERENCE_TRACKS.map((t) => (
              <div
                key={t.code}
                className="nexus-card rounded-lg border p-5"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
              >
                <span className="font-code text-xs font-bold" style={{ color: "var(--accent-helium)" }}>
                  {t.code}
                </span>
                <h3 className="comic-heading mt-1.5 text-xl">{t.title}</h3>
                <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {t.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Important Dates + Guidelines */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div
            className="nexus-card rounded-lg border p-6 lg:col-span-7"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <h2 className="text-2xl">Important Dates (Proposed)</h2>
            <div className="mt-4 divide-y" style={{ borderColor: "var(--border-subtle)" }}>
              {IMPORTANT_DATES.map((d) => (
                <div key={d.milestone} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <span className="font-medium">{d.milestone}</span>
                  <span className="font-code text-xs font-semibold" style={{ color: "var(--accent-brass)" }}>
                    {d.date}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="nexus-card space-y-3 rounded-lg border p-6 lg:col-span-5"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <h2 className="text-2xl">Submission &amp; Governance</h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Conference dates, proceedings partner, and keynote speakers are proposed and will be
              published once approved by MVSR management and the Advisory Body.
            </p>
            <Link
              href="/publications"
              className="comic-btn inline-block rounded px-4 py-2 text-xs no-underline"
              style={{ backgroundColor: "#22d3ee", color: "#09090b" }}
            >
              View Working Papers &amp; Collaborations →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
