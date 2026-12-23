import Link from "next/link";
import { TornPaperDivider } from "./TornPaperDivider";

export function Footer() {
  return (
    <footer
      className="relative text-sm"
      style={{
        backgroundColor: "#060813",
        color: "#cbd5e1",
      }}
    >
      <TornPaperDivider fill="#060813" className="-mt-5 sm:-mt-7" />

      <div className="w-full px-4 py-10 sm:px-8 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Brand & Links */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center gap-3">
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded border-2 border-black font-code text-xs font-bold shadow-[3px_3px_0_#7c3aed]"
                style={{ backgroundColor: "#facc15", color: "#0a0a0c" }}
              >
                |ψ⟩
              </span>
              <span className="comic-heading text-2xl text-white">MVSR Quantum Nexus</span>
            </div>

            <p className="max-w-xl text-xs leading-relaxed text-slate-300">
              Prototype portal prepared in support of the QUANTUM 360 FDP initiative — Department of
              Information Technology, MVSR Engineering College (Autonomous), Nadergul, Hyderabad.
              Proposed appointments, boards, and activities are subject to management approval.
            </p>

            <div className="flex flex-wrap gap-2 pt-1 font-code text-[11px]">
              <span className="rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 text-cyan-300">
                17.284° N, 78.545° E · HYDERABAD
              </span>
              <Link
                href="/privacy"
                className="rounded-full border border-white/20 px-3 py-1 text-slate-200 no-underline hover:border-amber-400"
              >
                Privacy & DPDP Notice ↗
              </Link>
              <Link
                href="/verify"
                className="rounded-full border border-white/20 px-3 py-1 text-slate-200 no-underline hover:border-amber-400"
              >
                Verify Certificate ↗
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-6 pt-3 text-xs sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <span className="font-code text-[11px] font-bold uppercase text-amber-400">
                  Lab & Learn
                </span>
                <Link href="/lab" className="text-slate-300 no-underline hover:text-white">Circuit Studio</Link>
                <Link href="/learn" className="text-slate-300 no-underline hover:text-white">Learning Map</Link>
                <Link href="/courses" className="text-slate-300 no-underline hover:text-white">Courses</Link>
                <Link href="/library" className="text-slate-300 no-underline hover:text-white">Digital Library</Link>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="font-code text-[11px] font-bold uppercase text-cyan-400">
                  Activities
                </span>
                <Link href="/events" className="text-slate-300 no-underline hover:text-white">5-Day FDP</Link>
                <Link href="/workshops" className="text-slate-300 no-underline hover:text-white">Workshops</Link>
                <Link href="/hackathons" className="text-slate-300 no-underline hover:text-white">Hackathons</Link>
                <Link href="/departments" className="text-slate-300 no-underline hover:text-white">Departments & Clubs</Link>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="font-code text-[11px] font-bold uppercase text-violet-400">
                  Governance
                </span>
                <Link href="/advisory" className="text-slate-300 no-underline hover:text-white">Advisory Body</Link>
                <Link href="/committees" className="text-slate-300 no-underline hover:text-white">9 Committees</Link>
                <Link href="/student-chapter" className="text-slate-300 no-underline hover:text-white">Student Chapter</Link>
                <Link href="/admin" className="text-slate-300 no-underline hover:text-white">Admin Console</Link>
              </div>
            </div>
          </div>

          {/* Right: ISSUE #01 CREDITS Comic Box */}
          <div
            className="rounded-lg border-2 p-5 lg:col-span-5"
            style={{
              borderColor: "#ec4899",
              background: "linear-gradient(135deg, #111827 0%, #1e1b4b 100%)",
              boxShadow: "6px 6px 0 #7c3aed",
            }}
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-2">
              <span className="comic-heading text-xl text-amber-400">ISSUE #01 CREDITS</span>
              <span className="font-code text-[11px] text-pink-300">PROTOTYPE EDITION</span>
            </div>
            <div className="mt-3 space-y-2 text-xs text-slate-300">
              <p>
                <strong className="text-white">Host:</strong> Department of Information Technology,
                MVSR Engineering College
              </p>
              <p>
                <strong className="text-white">Forum:</strong> Quantum Technology Research &
                Innovation Forum
              </p>
              <p>
                <strong className="text-white">Modules:</strong> 10-Qubit Simulator · Pyodide Lab ·
                AI Assistant · QUANTUM 360 FDP · Unified Registrations
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
