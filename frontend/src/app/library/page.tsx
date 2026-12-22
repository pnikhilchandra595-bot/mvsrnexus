import Link from "next/link";

const LIBRARY_SHELVES = [
  {
    shelf: "Core Textbooks",
    items: [
      {
        title: "Quantum Computation and Quantum Information",
        authors: "Michael A. Nielsen & Isaac L. Chuang",
        note: "Standard reference for gates, quantum Fourier transform, and error correction.",
        url: "https://www.cambridge.org/",
      },
      {
        title: "Quantum Computing: An Applied Approach",
        authors: "Jack D. Hidary",
        note: "Practical bridge from linear algebra to Qiskit, Cirq, and variational algorithms.",
        url: "https://link.springer.com/",
      },
    ],
  },
  {
    shelf: "Interactive Codebooks & Notes",
    items: [
      {
        title: "IBM Quantum Learning — Basics of Quantum Information",
        authors: "John Watrous / IBM Quantum",
        note: "Interactive lessons on single systems, multiple systems, and quantum circuits.",
        url: "https://learning.quantum.ibm.com/",
      },
      {
        title: "PennyLane Quantum Codebook",
        authors: "Xanadu",
        note: "Hands-on differentiable quantum programming and VQE/QAOA modules.",
        url: "https://pennylane.ai/qml/",
      },
    ],
  },
];

export default function LibraryPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
            Reading Room
          </p>
          <h1 className="mt-1 text-3xl font-semibold">Digital Library</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            Verified textbooks, open lecture notes, and interactive codebooks curated by the
            Department of IT.
          </p>
        </div>
        <Link
          href="/resources"
          className="text-sm font-semibold underline underline-offset-4"
          style={{ color: "var(--accent-plum)" }}
        >
          Search full resource table →
        </Link>
      </div>

      <div className="space-y-8">
        {LIBRARY_SHELVES.map((group) => (
          <section key={group.shelf} className="space-y-4">
            <h2 className="text-xl font-semibold">{group.shelf}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {group.items.map((book) => (
                <article
                  key={book.title}
                  className="flex flex-col justify-between rounded-lg border p-5"
                  style={{
                    borderColor: "var(--border-subtle)",
                    backgroundColor: "var(--bg-surface)",
                  }}
                >
                  <div>
                    <p className="font-code text-xs" style={{ color: "var(--accent-helium)" }}>
                      {book.authors}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold">{book.title}</h3>
                    <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
                      {book.note}
                    </p>
                  </div>
                  <div className="mt-4">
                    <a
                      href={book.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold underline"
                      style={{ color: "var(--accent-plum)" }}
                    >
                      Open publisher / resource ↗
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
