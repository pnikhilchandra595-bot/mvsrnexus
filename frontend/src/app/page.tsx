import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CircuitStudio } from "@/components/CircuitStudio";
import { CryostatNavigator } from "@/components/CryostatNavigator";
import { HeroOrbitalHalo } from "@/components/HeroOrbitalHalo";
import { TornPaperDivider } from "@/components/TornPaperDivider";
import { LEARNING_STAGES, UPCOMING_EVENTS } from "@/lib/data/curriculum";

const FLAGSHIP_STAGE = [
  {
    kicker: "SIMULATOR · UP TO 10 QUBITS",
    title: "10-Qubit Circuit Studio",
    pill: "Qiskit + OpenQASM 2.0 + Bloch 3D",
    status: "SIMULATOR ONLINE",
    statusColor: "#10b981",
    desc: "Build circuits interactively, scrub statevector steps, inspect phase wheels, and toggle NISQ noise.",
    href: "/lab",
    cta: "Open Studio",
  },
  {
    kicker: "FACULTY DEVELOPMENT PROGRAMME",
    title: "QUANTUM 360: 5-Day FDP",
    pill: "₹43,000 Proposal · 5-Day Schedule",
    status: "REGISTRATIONS OPEN",
    statusColor: "#10b981",
    desc: "Hands-on faculty training on quantum algorithms, Qiskit labs, and post-quantum cryptography at MVSR.",
    href: "/events",
    cta: "Register Now",
  },
  {
    kicker: "HACKATHONS · WORKSHOPS · CHAPTER",
    title: "Quantum Hackathons & Labs",
    pill: "Teams · Judge Scoring · Verified Certs",
    status: "PORTAL ACTIVE",
    statusColor: "#22d3ee",
    desc: "Join department hackathons, reserve seats in practical workshops, and verify completion certificates.",
    href: "/hackathons",
    cta: "Explore Hackathons",
  },
];

const COMIC_CARDS = [
  {
    num: "01 / YOUR CIRCUIT",
    title: "10 QUBITS LIVE",
    desc: "1024 complex amplitudes, phase dials, and 3D Bloch sphere right in your browser.",
    bg: "#facc15",
    fg: "#09090b",
    muted: "#27272a",
    tilt: "-rotate-1",
    href: "/lab",
  },
  {
    num: "02 / YOUR CODE",
    title: "PYODIDE RUNNER",
    desc: "Execute Python & NumPy quantum scripts safely in an isolated Web Worker.",
    bg: "#fafaf9",
    fg: "#09090b",
    muted: "#3f3f46",
    tilt: "rotate-1",
    href: "/lab",
  },
  {
    num: "03 / YOUR CAMPUS",
    title: "DEPTS & CLUBS",
    desc: "Every MVSR department & club posts events with one unified registration system.",
    bg: "#ec4899",
    fg: "#ffffff",
    muted: "#fce7f3",
    tilt: "-rotate-1",
    href: "/departments",
  },
  {
    num: "04 / YOUR PROOF",
    title: "VERIFIED CERTS",
    desc: "Workshop attendance auto-issues unique MVSR-QN codes anyone can verify.",
    bg: "#09090b",
    fg: "#facc15",
    muted: "#cbd5e1",
    tilt: "rotate-1",
    href: "/verify",
  },
];

const MARQUEE_PANELS = [
  { tag: "PANEL 01", title: "10-Qubit Statevector Lab", accent: "#22d3ee", href: "/lab" },
  { tag: "PANEL 02", title: "3D Dilution Cryostat", accent: "#facc15", href: "/research" },
  { tag: "PANEL 03", title: "QUANTUM 360 5-Day FDP", accent: "#ec4899", href: "/events" },
  { tag: "PANEL 04", title: "Qiskit Fall Fest & Hackathons", accent: "#a855f7", href: "/hackathons" },
  { tag: "PANEL 05", title: "AI Margin Assistant", accent: "#22d3ee", href: "/learn" },
  { tag: "PANEL 06", title: "9 Proposed Credit Courses", accent: "#facc15", href: "/courses" },
  { tag: "PANEL 07", title: "MVSR Departments & Clubs", accent: "#ec4899", href: "/departments" },
];

export default function HomePage() {
  return (
    <div className="w-full space-y-0">
      {/* 1. Live Quantum Telemetry Strip */}
      <div className="w-full px-4 pt-5 sm:px-8 lg:px-10">
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-xs"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2 font-code font-semibold" style={{ color: "var(--accent-helium)" }}>
              <span className="live-dot inline-block h-2 w-2 rounded-full" style={{ backgroundColor: "var(--accent-helium)" }} />
              Simulator Active (2¹⁰)
            </span>
            <span className="inline-flex items-center gap-2 font-code font-semibold" style={{ color: "var(--accent-plum)" }}>
              <span className="live-dot inline-block h-2 w-2 rounded-full" style={{ backgroundColor: "var(--accent-plum)" }} />
              Pyodide Worker Ready
            </span>
            <span className="inline-flex items-center gap-2 font-code font-semibold" style={{ color: "var(--accent-brass)" }}>
              <span className="live-dot inline-block h-2 w-2 rounded-full" style={{ backgroundColor: "var(--accent-brass)" }} />
              5-Day FDP Open
            </span>
            <span className="hidden font-code xl:inline" style={{ color: "var(--text-muted)" }}>
              · Ctrl+K Command Palette
            </span>
          </div>
          <Link
            href="/my-registrations"
            className="group inline-flex items-center gap-1 font-code font-semibold no-underline"
            style={{ color: "var(--accent-helium)" }}
          >
            My Registrations
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 2. Spider-Verse / Halftone Hero Section */}
      <section className="relative overflow-hidden px-4 py-6 sm:px-8 lg:px-10">
        <HeroOrbitalHalo />
        <div
          className="halftone-bg relative z-10 flex min-h-[380px] flex-col justify-center overflow-hidden rounded-xl border-2 border-black shadow-[6px_6px_0_#7c3aed] sm:min-h-[440px] sm:shadow-[8px_8px_0_#7c3aed]"
          style={{ backgroundColor: "#060813" }}
        >
          <img
            src="/images/quantum-cryostat-hero.jpg"
            alt="Quantum dilution refrigerator cryostat with glowing quantum interference waves"
            className="absolute inset-0 h-full w-full object-cover object-right opacity-85"
          />
          <div
            className="relative z-10 flex flex-col justify-center p-5 sm:p-10 lg:max-w-3xl"
            style={{
              background:
                "linear-gradient(90deg, rgba(6,8,19,0.96) 0%, rgba(6,8,19,0.84) 68%, rgba(6,8,19,0.22) 100%)",
            }}
          >
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/50 bg-black/70 px-3 py-1 font-code text-[11px] font-bold uppercase tracking-widest text-cyan-300">
              NEXUS &apos;26 · DEPARTMENT OF IT · MVSR ENGINEERING COLLEGE
            </div>

            <h1 className="comic-heading mt-3 text-4xl text-white sm:text-6xl xl:text-7xl">
              MVSR{" "}
              <span style={{ color: "#facc15" }}>QUANTUM</span>{" "}
              <span style={{ color: "#ec4899" }}>NEXUS</span>
            </h1>

            <p className="mt-2 font-notebook text-base italic text-amber-300 sm:text-xl">
              Connecting Minds. Shaping the Quantum Future.
            </p>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              Quantum Technology Research &amp; Innovation Forum — 10-qubit interactive simulator,
              in-browser Python lab, college-wide activities, hackathons, and QUANTUM 360 FDP.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/lab"
                className="comic-btn inline-flex items-center gap-2 rounded px-6 py-3 text-base no-underline"
                style={{ backgroundColor: "#facc15", color: "#09090b" }}
              >
                Launch Circuit Studio →
              </Link>
              <Link
                href="/events"
                className="comic-btn inline-flex items-center gap-2 rounded px-5 py-3 text-base text-white no-underline"
                style={{ backgroundColor: "#7c3aed" }}
              >
                Register FDP / Events ↗
              </Link>
              <Link
                href="/departments"
                className="inline-flex items-center gap-1.5 rounded border-2 border-white/30 bg-black/60 px-4 py-3 font-code text-xs font-bold uppercase text-white no-underline hover:border-cyan-400"
              >
                Departments &amp; Clubs
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Flagship 3-Column Bento ("THE MAIN STAGE") */}
      <section className="px-4 py-6 sm:px-8 lg:px-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-code text-xs font-bold uppercase tracking-widest" style={{ color: "#ec4899" }}>
              NEXUS &apos;26 / THE MAIN STAGE
            </p>
            <h2 className="comic-heading mt-1 text-3xl sm:text-4xl">Flagship Quantum Tracks</h2>
          </div>
          <Link href="/events" className="font-code text-xs font-bold uppercase underline" style={{ color: "var(--accent-helium)" }}>
            View All Programmes ↗
          </Link>
        </div>

        <div
          className="overflow-hidden rounded-xl border-2 border-black shadow-[6px_6px_0_#facc15]"
          style={{
            backgroundColor: "#0b0f1e",
            borderTopColor: "#facc15",
          }}
        >
          <div className="grid divide-y divide-white/10 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {FLAGSHIP_STAGE.map((item) => (
              <div key={item.title} className="flex flex-col justify-between p-6 text-white">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 font-code text-[11px]">
                    <span className="text-slate-400">{item.kicker}</span>
                    <span className="inline-flex items-center gap-1.5 font-bold" style={{ color: item.statusColor }}>
                      <span className="live-dot h-2 w-2 rounded-full" style={{ backgroundColor: item.statusColor }} />
                      {item.status}
                    </span>
                  </div>
                  <h3 className="comic-heading text-2xl text-white">{item.title}</h3>
                  <div className="inline-block rounded-full border border-pink-500/40 bg-pink-500/15 px-3 py-1 font-code text-[11px] font-semibold text-pink-300">
                    {item.pill}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">{item.desc}</p>
                </div>

                <div className="mt-5 pt-3 border-t border-white/10">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 font-code text-xs font-bold uppercase text-amber-400 no-underline hover:text-cyan-300"
                  >
                    {item.cta} <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Color-Blocked Comic Section ("YOUR LAB. YOUR WAY.") */}
      <div className="relative mt-6">
        <TornPaperDivider fill="#4c1d95" />
        <section
          className="halftone-bg px-4 py-12 text-white sm:px-8 lg:px-10"
          style={{
            background: "linear-gradient(135deg, #4c1d95 0%, #831843 100%)",
          }}
        >
          <div className="mb-8 text-center">
            <p className="font-code text-xs font-bold uppercase tracking-widest text-amber-300">
              BUILT FOR STUDENTS, FACULTY &amp; RESEARCHERS
            </p>
            <h2 className="comic-heading mt-1 text-4xl text-white sm:text-5xl">
              YOUR LAB. <span style={{ color: "#facc15" }}>YOUR WAY.</span>
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {COMIC_CARDS.map((card) => (
              <Link
                key={card.num}
                href={card.href}
                className={`comic-card block rounded-lg p-5 no-underline ${card.tilt}`}
                style={{ backgroundColor: card.bg, color: card.fg }}
              >
                <span className="font-code text-[11px] font-bold uppercase opacity-80">
                  {card.num}
                </span>
                <h3 className="comic-heading mt-2 text-2xl">{card.title}</h3>
                <p className="mt-2 text-xs font-medium leading-relaxed" style={{ color: card.muted }}>
                  {card.desc}
                </p>
              </Link>
            ))}
          </div>

          {/* At A Glance 3-Column Stats Bar */}
          <div className="mt-12 rounded-xl border-2 border-black bg-black/55 p-6 shadow-[6px_6px_0_#09090b]">
            <h3 className="comic-heading text-center text-2xl text-white sm:text-3xl">
              WHERE MVSR&apos;S <span style={{ color: "#22d3ee" }}>SHARPEST MINDS</span> COME TO BUILD
            </h3>
            <div className="mt-6 grid gap-4 text-center sm:grid-cols-3">
              <div className="rounded-lg border border-pink-400/50 bg-purple-950/80 p-4">
                <div className="comic-heading text-4xl text-amber-400">10 QUBITS</div>
                <div className="mt-1 font-code text-xs uppercase text-pink-200">
                  2¹⁰ Statevector + Bloch 3D
                </div>
              </div>
              <div className="rounded-lg border border-white/15 bg-black/40 p-4">
                <div className="comic-heading text-4xl text-cyan-300">9 COURSES</div>
                <div className="mt-1 font-code text-xs uppercase text-slate-300">
                  Credit Tracks &amp; Labs
                </div>
              </div>
              <div className="rounded-lg border border-white/15 bg-black/40 p-4">
                <div className="comic-heading text-4xl text-white">9 DEPTS &amp; CLUBS</div>
                <div className="mt-1 font-code text-xs uppercase text-slate-300">
                  Unified Campus Registration
                </div>
              </div>
            </div>
          </div>
        </section>
        <TornPaperDivider fill="var(--bg-frost)" className="-mt-5 sm:-mt-7" />
      </div>

      {/* 5. Angled Comic-Panel Gallery Marquee */}
      <section className="overflow-hidden py-8">
        <div className="mb-4 flex items-center justify-between px-4 sm:px-8 lg:px-10">
          <div>
            <p className="font-code text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent-helium)" }}>
              HIGHLIGHTS STRIP
            </p>
            <h2 className="comic-heading text-3xl">Inside Quantum Nexus</h2>
          </div>
          <Link href="/gallery" className="font-code text-xs font-bold uppercase underline" style={{ color: "var(--accent-plum)" }}>
            Full Gallery ↗
          </Link>
        </div>

        <div className="comic-marquee-track gap-4 px-4">
          {[...MARQUEE_PANELS, ...MARQUEE_PANELS].map((panel, i) => (
            <Link
              key={`${panel.tag}-${i}`}
              href={panel.href}
              className="comic-panel group flex h-28 w-64 shrink-0 flex-col justify-between border-2 border-black bg-[#0b0f1e] p-4 pl-6 text-white no-underline transition-transform hover:-translate-y-1"
            >
              <span className="font-code text-[10px] font-bold" style={{ color: panel.accent }}>
                {panel.tag}
              </span>
              <span className="comic-heading text-xl text-white group-hover:text-amber-300">
                {panel.title}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Live Circuit Studio Demo */}
      <section className="min-w-0 max-w-full overflow-hidden px-4 py-4 sm:px-8 lg:px-10">
        <CircuitStudio compact initialPreset="bell" />
      </section>

      {/* 7. Cryostat Navigator for 4 Research Verticals */}
      <section aria-labelledby="cryostat-heading" className="space-y-4 px-4 py-8 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 id="cryostat-heading" className="comic-heading text-3xl">
              Research Verticals
            </h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Select a cryostat plate to inspect each research group and active project.
            </p>
          </div>
          <Link
            href="/research"
            className="group inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4"
            style={{ color: "var(--accent-plum)" }}
          >
            View all research
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        <CryostatNavigator />
      </section>

      {/* 8. Learning Map & Upcoming Events */}
      <section className="grid gap-8 px-4 pb-12 pt-4 sm:px-8 lg:grid-cols-12 lg:px-10">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-baseline justify-between">
            <h2 className="comic-heading text-3xl">Six-Stage Learning Map</h2>
            <Link
              href="/learn"
              className="group inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4"
              style={{ color: "var(--accent-plum)" }}
            >
              Open curriculum
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {LEARNING_STAGES.map((stage) => (
              <Link
                key={stage.id}
                href={`/learn#${stage.id}`}
                className="nexus-card group rounded-lg border p-4 no-underline"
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
            <h2 className="comic-heading text-3xl">Proposed Events &amp; FDP</h2>
            <Link
              href="/events"
              className="group inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4"
              style={{ color: "var(--accent-plum)" }}
            >
              All events
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-3">
            {UPCOMING_EVENTS.slice(0, 3).map((ev) => (
              <div
                key={ev.id}
                className="nexus-card rounded-lg border p-4"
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
                  Venue: {ev.venue}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
