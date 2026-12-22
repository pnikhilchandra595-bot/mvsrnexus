import Link from "next/link";

const CONCEPTS = [
  {
    title: "Superposition",
    detail:
      "A qubit can exist in a linear combination α|0⟩ + β|1⟩ where |α|² + |β|² = 1, enabling parallel amplitude evolution.",
  },
  {
    title: "Entanglement",
    detail:
      "Multi-qubit states like (|00⟩ + |11⟩)/√2 exhibit correlations stronger than any classical joint probability distribution.",
  },
  {
    title: "Interference",
    detail:
      "Quantum gates rotate complex amplitudes so wrong answers cancel destructively while correct answers reinforce constructively.",
  },
  {
    title: "Measurement",
    detail:
      "Reading a qubit projects its superposition onto |0⟩ or |1⟩ with probability |α|² or |β|², yielding classical bits.",
  },
];

const COMPARISON = [
  {
    dimension: "Information Unit",
    classical: "Bit (strictly 0 or 1)",
    quantum: "Qubit (α|0⟩ + β|1⟩ on the Bloch sphere)",
  },
  {
    dimension: "Logic Operations",
    classical: "Boolean gates (AND, OR, NOT — irreversible)",
    quantum: "Unitary matrices (H, X, CNOT — reversible)",
  },
  {
    dimension: "State Space (n units)",
    classical: "1 of 2ⁿ states at a time",
    quantum: "Complex vector of 2ⁿ amplitudes simultaneously",
  },
  {
    dimension: "Copying Data",
    classical: "Trivial fan-out and backup",
    quantum: "Forbidden for unknown states (No-Cloning Theorem)",
  },
  {
    dimension: "Best Suited For",
    classical: "Deterministic business logic, databases, UI",
    quantum: "Chemistry simulation, combinatorial optimization, factoring",
  },
];

const APPLICATIONS = [
  {
    sector: "Combinatorial Optimization",
    example: "QAOA for campus transit routing, power grid scheduling, and logistics.",
  },
  {
    sector: "Cryptography & Cybersecurity",
    example: "BB84 quantum key distribution and NIST post-quantum lattice cryptography.",
  },
  {
    sector: "Materials & Drug Discovery",
    example: "Variational Quantum Eigensolver (VQE) for molecular ground-state energies.",
  },
  {
    sector: "Machine Learning",
    example: "Quantum kernel methods and parameterized classifiers for high-dimensional data.",
  },
];

export default function FoundationsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6">
      <div>
        <p
          className="font-code text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--accent-helium)" }}
        >
          Concept Explainers
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Quantum Foundations</h1>
        <p className="mt-2 max-w-2xl text-sm" style={{ color: "var(--text-muted)" }}>
          Core principles, how quantum processors differ from classical CPUs, and real-world
          application domains.
        </p>
      </div>

      {/* Concept Explainers */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CONCEPTS.map((c) => (
          <div
            key={c.title}
            className="rounded-lg border p-5"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <h2 className="text-lg font-semibold">{c.title}</h2>
            <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
              {c.detail}
            </p>
          </div>
        ))}
      </section>

      {/* Classical vs Quantum */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Classical vs. Quantum Computing</h2>
        <div className="overflow-x-auto rounded-lg border" style={{ borderColor: "var(--border-subtle)" }}>
          <table className="w-full text-left text-sm">
            <thead style={{ backgroundColor: "var(--bg-surface)" }}>
              <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
                <th className="px-4 py-3 font-semibold">Dimension</th>
                <th className="px-4 py-3 font-semibold">Classical Computing</th>
                <th className="px-4 py-3 font-semibold">Quantum Computing</th>
              </tr>
            </thead>
            <tbody style={{ backgroundColor: "var(--bg-elevated)" }}>
              {COMPARISON.map((row) => (
                <tr key={row.dimension} className="border-b last:border-b-0" style={{ borderColor: "var(--border-subtle)" }}>
                  <td className="px-4 py-3 font-semibold">{row.dimension}</td>
                  <td className="px-4 py-3" style={{ color: "var(--text-muted)" }}>
                    {row.classical}
                  </td>
                  <td className="px-4 py-3">{row.quantum}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Applications */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold">Key Applications</h2>
          <Link
            href="/lab"
            className="text-sm font-semibold underline underline-offset-4"
            style={{ color: "var(--accent-plum)" }}
          >
            Try circuits in the Lab →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {APPLICATIONS.map((app) => (
            <div
              key={app.sector}
              className="rounded-lg border p-5"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
            >
              <h3 className="text-base font-semibold">{app.sector}</h3>
              <p className="mt-1.5 text-sm" style={{ color: "var(--text-muted)" }}>
                {app.example}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
