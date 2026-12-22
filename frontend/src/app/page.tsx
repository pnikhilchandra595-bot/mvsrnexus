import Link from "next/link";
import { CircuitStudio } from "@/components/CircuitStudio";
import { CryostatNavigator } from "@/components/CryostatNavigator";
import { LEARNING_STAGES, UPCOMING_EVENTS } from "@/lib/data/curriculum";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6">
      {/* Hero: Calm lab-notebook header + Living Hero Circuit */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-5">
          <p
            className="font-code text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--accent-helium)" }}
          >
            Department of IT · MVSR Engineering College
          </p>
          <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">
            MVSR Quantum Nexus
          </h1>
          <p className="text-base" style={{ color: "var(--text-muted)" }}>
            A proposed quantum research and innovation forum in Hyderabad—combining an
            interactive browser quantum lab, structured curriculum, faculty research verticals,
            and open academic resources.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/lab"
              className="rounded px-4 py-2 text-sm font-semibold no-underline"
              style={{
                backgroundColor: "var(--accent-copper)",
                color: "var(--accent-copper-fg)",
              }}
            >
              Open Full Circuit Studio
            </Link>
            <Link
              href="/learn"
              className="rounded border px-4 py-2 text-sm font-semibold no-underline"
              style={{
                borderColor: "var(--border-strong)",
                color: "var(--text-teal)",
              }}
            >
              Start Learning Map
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <CircuitStudio compact initialPreset="bell" />
        </div>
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
                className="rounded-lg border p-4 no-underline transition-colors hover:border-current"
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
                <h3 className="mt-1 text-base font-semibold">{stage.title}</h3>
                <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  {stage.summary}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-2xl font-semibold">Next Events</h2>
            <Link
              href="/events"
              className="text-sm font-semibold underline underline-offset-4"
              style={{ color: "var(--accent-plum)" }}
            >
              All events →
            </Link>
          </div>

          <div className="space-y-3">
            {UPCOMING_EVENTS.map((ev) => (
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
