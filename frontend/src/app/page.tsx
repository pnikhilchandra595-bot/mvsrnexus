import Link from "next/link";
import { CircuitStudio } from "@/components/CircuitStudio";
import { CryostatNavigator } from "@/components/CryostatNavigator";
import { LEARNING_STAGES, UPCOMING_EVENTS } from "@/lib/data/curriculum";

const PLATFORM_METRICS = [
  { value: "10 Qubits", label: "Browser Statevector & Noise Lab" },
  { value: "Pyodide", label: "Isolated Python Web Worker" },
  { value: "6 Stages", label: "Structured Quantum Curriculum" },
  { value: "4 Verticals", label: "Faculty & Student Research" },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6">
      {/* Hero: Architectural lab-notebook header + Living Hero Circuit */}
      <section className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-5">
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-code text-[11px] font-semibold uppercase tracking-wider"
            style={{
              borderColor: "var(--border-strong)",
              backgroundColor: "var(--bg-surface)",
              color: "var(--accent-helium)",
            }}
          >
            Department of IT · MVSR Engineering College
          </div>

          <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
            MVSR Quantum Nexus
          </h1>

          <p className="text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
            A working quantum lab presented as a calm research notebook—combining a 10-qubit
            interactive simulator, in-browser Python execution, structured curriculum, and faculty
            research verticals in Hyderabad.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/lab"
              className="rounded-md px-5 py-2.5 text-sm font-semibold no-underline transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--accent-copper)",
                color: "var(--accent-copper-fg)",
              }}
            >
              Launch Circuit Studio
            </Link>
            <Link
              href="/events"
              className="rounded-md border px-5 py-2.5 text-sm font-semibold no-underline"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--bg-surface)",
                color: "var(--text-teal)",
              }}
            >
              5-Day FDP Proposal
            </Link>
          </div>

          {/* Metrics Strip */}
          <div className="grid grid-cols-2 gap-3 pt-3">
            {PLATFORM_METRICS.map((m) => (
              <div
                key={m.value}
                className="rounded-lg border p-3"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-surface)",
                }}
              >
                <div className="font-code text-sm font-semibold" style={{ color: "var(--accent-helium)" }}>
                  {m.value}
                </div>
                <div className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <CircuitStudio compact initialPreset="bell" />
        </div>
      </section>

      {/* Quick-Launch Bento Grid */}
      <section aria-label="Platform Pillars" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            href: "/foundations",
            kicker: "01 · Concepts",
            title: "Quantum Foundations",
            desc: "Superposition, interference, classical vs. quantum comparison, and applications.",
          },
          {
            href: "/courses",
            kicker: "02 · Academics",
            title: "9 Proposed Courses",
            desc: "Structured credit tracks from linear algebra to post-quantum security.",
          },
          {
            href: "/library",
            kicker: "03 · Reading Room",
            title: "Digital Library",
            desc: "Verified textbooks, IBM Quantum Learning, and PennyLane codebooks.",
          },
          {
            href: "/ecosystem",
            kicker: "04 · Network",
            title: "Indian & Global Hubs",
            desc: "DST National Quantum Mission, C-DAC QSim, IISc/TIFR, and CERN QTI.",
          },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="nexus-card rounded-lg border p-5 no-underline"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-surface)",
            }}
          >
            <span className="font-code text-xs font-semibold" style={{ color: "var(--accent-helium)" }}>
              {card.kicker}
            </span>
            <h2 className="mt-1.5 text-lg font-semibold" style={{ color: "var(--text-teal)" }}>
              {card.title}
            </h2>
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {card.desc}
            </p>
          </Link>
        ))}
      </section>

      {/* Cryostat Navigator for 4 Research Verticals */}
      <section aria-labelledby="cryostat-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 id="cryostat-heading" className="text-2xl font-semibold">
              Research Verticals
            </h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Select a cryostat plate to inspect each research group and active project.
            </p>
          </div>
          <Link
            href="/research"
            className="text-sm font-semibold underline underline-offset-4"
            style={{ color: "var(--accent-plum)" }}
          >
            View all research →
          </Link>
        </div>

        <CryostatNavigator />
      </section>

      {/* Learning Map & Upcoming Events side by side */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-baseline justify-between">
            <h2 className="text-2xl font-semibold">Six-Stage Learning Map</h2>
            <Link
              href="/learn"
              className="text-sm font-semibold underline underline-offset-4"
              style={{ color: "var(--accent-plum)" }}
            >
              Open curriculum →
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {LEARNING_STAGES.map((stage) => (
              <Link
                key={stage.id}
                href={`/learn#${stage.id}`}
                className="nexus-card rounded-lg border p-4 no-underline"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-surface)",
                }}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-code font-semibold" style={{ color: "var(--accent-helium)" }}>
                    Stage {stage.stage}
                  </span>
                  <span className="font-code" style={{ color: "var(--text-muted)" }}>
                    {stage.progressPercent}%
                  </span>
                </div>
                <h3 className="mt-1 text-base font-semibold" style={{ color: "var(--text-teal)" }}>
                  {stage.title}
                </h3>
                <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  {stage.summary}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-2xl font-semibold">Proposed Events & FDP</h2>
            <Link
              href="/events"
              className="text-sm font-semibold underline underline-offset-4"
              style={{ color: "var(--accent-plum)" }}
            >
              All events →
            </Link>
          </div>

          <div className="space-y-3">
            {UPCOMING_EVENTS.slice(0, 3).map((ev) => (
              <div
                key={ev.id}
                className="rounded-lg border p-4"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-surface)",
                }}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-code font-semibold" style={{ color: "var(--accent-copper)" }}>
                    {ev.type} · {ev.date}
                  </span>
                  <span className="font-medium" style={{ color: "var(--accent-helium)" }}>
                    {ev.status}
                  </span>
                </div>
                <h3 className="mt-1 text-base font-semibold">{ev.title}</h3>
                <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  {ev.venue}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
