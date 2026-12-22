const INDIAN_HUBS = [
  {
    name: "National Quantum Mission (DST, Govt. of India)",
    focus: "Thematic hubs in Quantum Computing, Communication, Sensing & Materials",
    url: "https://dst.gov.in/",
  },
  {
    name: "C-DAC Quantum Computing (QSim)",
    focus: "Indigenous quantum simulation toolkit with IISc Bengaluru & IIT Roorkee",
    url: "https://www.cdac.in/",
  },
  {
    name: "IISc Bengaluru & TIFR Mumbai",
    focus: "Superconducting qubits, quantum optics, and foundational theory",
    url: "https://www.iisc.ac.in/",
  },
  {
    name: "IIIT Hyderabad — Center for Quantum Science & Technology",
    focus: "Quantum information, cryptography, and regional academic collaboration",
    url: "https://www.iiit.ac.in/",
  },
];

const GLOBAL_HUBS = [
  {
    name: "IBM Quantum Network & Learning",
    focus: "Cloud superconducting processors, Qiskit SDK, and open curriculum",
    url: "https://learning.quantum.ibm.com/",
  },
  {
    name: "CERN Quantum Technology Initiative",
    focus: "Quantum computing, sensing, and networks for high-energy physics",
    url: "https://quantum.cern/",
  },
  {
    name: "NIST Post-Quantum Cryptography",
    focus: "ML-KEM, ML-DSA, and SLH-DSA cryptographic standards",
    url: "https://csrc.nist.gov/",
  },
];

export default function EcosystemPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Institutes & Missions
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Indian & Global Quantum Ecosystem</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          National missions, academic centres, and international standards bodies aligned with
          MVSR Quantum Nexus.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">India — National & Academic Initiatives</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {INDIAN_HUBS.map((hub) => (
            <div
              key={hub.name}
              className="rounded-lg border p-5"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
            >
              <h3 className="text-base font-semibold">{hub.name}</h3>
              <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
                {hub.focus}
              </p>
              <a
                href={hub.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-xs font-semibold underline"
                style={{ color: "var(--accent-plum)" }}
              >
                Visit official site ↗
              </a>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Global Ecosystem & Standards</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {GLOBAL_HUBS.map((hub) => (
            <div
              key={hub.name}
              className="rounded-lg border p-5"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
            >
              <h3 className="text-base font-semibold">{hub.name}</h3>
              <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
                {hub.focus}
              </p>
              <a
                href={hub.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-xs font-semibold underline"
                style={{ color: "var(--accent-plum)" }}
              >
                Visit official site ↗
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
