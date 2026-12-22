import Link from "next/link";

export function Footer() {
  return (
    <footer
      className="border-t py-8 text-sm"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-surface)",
        color: "var(--text-muted)",
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:flex-row sm:px-6">
        <div>
          <p className="font-notebook text-base font-semibold" style={{ color: "var(--text-teal)" }}>
            MVSR Quantum Nexus
          </p>
          <p className="mt-1 max-w-md text-xs">
            Proposed quantum research and innovation forum from the Department of Information
            Technology, MVSR Engineering College, Nadergul, Hyderabad.
          </p>
        </div>

        <div className="flex flex-wrap gap-6 text-xs">
          <div className="flex flex-col gap-1.5">
            <span className="font-semibold" style={{ color: "var(--text-teal)" }}>
              Notebook
            </span>
            <Link href="/lab" style={{ color: "var(--accent-plum)" }}>
              Circuit Studio
            </Link>
            <Link href="/learn" style={{ color: "var(--accent-plum)" }}>
              Learning Map
            </Link>
            <Link href="/research" style={{ color: "var(--accent-plum)" }}>
              Research Verticals
            </Link>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="font-semibold" style={{ color: "var(--text-teal)" }}>
              Institution
            </span>
            <Link href="/about" style={{ color: "var(--accent-plum)" }}>
              About & Governance
            </Link>
            <Link href="/events" style={{ color: "var(--accent-plum)" }}>
              Events & FDP
            </Link>
            <Link href="/admin" style={{ color: "var(--accent-plum)" }}>
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
