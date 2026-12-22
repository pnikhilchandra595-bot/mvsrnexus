export default function GalleryPage() {
  const slots = [
    {
      title: "IT Block Lab 3 — Quantum Simulation Workstation",
      caption: "Reserved for verified MVSR campus photography (pending image rights clearance).",
      tag: "Campus Lab",
    },
    {
      title: "5-Day Faculty Development Program",
      caption: "Reserved for FDP session photographs after event completion and participant consent.",
      tag: "FDP Archive",
    },
    {
      title: "Hand-Drawn Bloch Sphere & Circuit Diagrams",
      caption: "Reserved for faculty-authored notebook illustrations.",
      tag: "Notebook Art",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Media Archive
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Lab & Event Gallery</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Real college photographs and hand-drawn diagrams will be published here once image rights
          and participant consent are confirmed.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {slots.map((slot) => (
          <figure
            key={slot.title}
            className="rounded-lg border p-5"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <div
              className="notebook-grid flex h-40 items-center justify-center rounded border text-xs font-code"
              style={{ borderColor: "var(--border-strong)", color: "var(--text-muted)" }}
            >
              [{slot.tag} — Image Pending Clearance]
            </div>
            <figcaption className="mt-3">
              <p className="text-sm font-semibold">{slot.title}</p>
              <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                {slot.caption}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
