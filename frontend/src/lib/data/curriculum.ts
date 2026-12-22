export interface LearningStage {
  id: string;
  stage: number;
  title: string;
  summary: string;
  topics: string[];
  presetCircuit: string;
  progressPercent: number;
}

export const LEARNING_STAGES: LearningStage[] = [
  {
    id: "stage-1",
    stage: 1,
    title: "Qubits & Superposition",
    summary:
      "Classical bits vs. two-level quantum states, Dirac ket notation, and the Hadamard transform.",
    topics: ["Ket |0⟩ and |1⟩", "Bloch Sphere Geometry", "Hadamard Gate"],
    presetCircuit: "superposition",
    progressPercent: 100,
  },
  {
    id: "stage-2",
    stage: 2,
    title: "Phase & Interference",
    summary:
      "Relative phase, Pauli-Z, S and T rotations, and why amplitudes cancel or reinforce.",
    topics: ["Z / S / T Gates", "H-Z-H = X Identity", "Mach-Zehnder Analogy"],
    presetCircuit: "interference",
    progressPercent: 80,
  },
  {
    id: "stage-3",
    stage: 3,
    title: "Entanglement & Bell Pairs",
    summary:
      "Two-qubit tensor products, CNOT control-target action, and non-local correlations.",
    topics: ["Tensor Products", "CNOT Gate", "Bell State |Φ+⟩"],
    presetCircuit: "bell",
    progressPercent: 45,
  },
  {
    id: "stage-4",
    stage: 4,
    title: "Quantum Algorithms",
    summary:
      "Oracle queries, Deutsch-Jozsa, Grover amplitude amplification, and QFT.",
    topics: ["Phase Kickback", "Deutsch-Jozsa", "Grover Search"],
    presetCircuit: "ghz",
    progressPercent: 15,
  },
  {
    id: "stage-5",
    stage: 5,
    title: "Noise & Error Mitigation",
    summary:
      "Depolarizing channels, readout bit-flips, and comparing ideal vs. NISQ hardware results.",
    topics: ["T1 / T2 Decoherence", "Readout Error", "Zero-Noise Extrapolation"],
    presetCircuit: "bitflip",
    progressPercent: 0,
  },
  {
    id: "stage-6",
    stage: 6,
    title: "Research & Applications",
    summary:
      "Variational eigensolvers, QAOA optimization, and post-quantum cryptography.",
    topics: ["VQE", "QAOA", "BB84 Key Distribution"],
    presetCircuit: "ghz",
    progressPercent: 0,
  },
];

export interface ResearchVertical {
  id: string;
  plate: string;
  temp: string;
  title: string;
  lead: string;
  summary: string;
  projects: string[];
}

export const RESEARCH_VERTICALS: ResearchVertical[] = [
  {
    id: "algorithms",
    plate: "50 K Stage",
    temp: "50 K",
    title: "Quantum Algorithms & Optimization",
    lead: "Department of IT — Algorithms Group",
    summary:
      "Combinatorial routing, QAOA scheduling, and hybrid variational solvers benchmarked on 4–10 qubit simulators.",
    projects: [
      "Campus Bus Routing via QAOA",
      "Grover Oracle Synthesis for SAT",
    ],
  },
  {
    id: "qml",
    plate: "4 K Stage",
    temp: "4 K",
    title: "Quantum Machine Learning",
    lead: "Department of IT — QML Lab",
    summary:
      "Parameterized quantum circuits, kernel methods, and feature encoding for medical and sensor datasets.",
    projects: [
      "Variational Quantum Classifiers on Tabular Data",
      "Quantum Kernel Alignment Study",
    ],
  },
  {
    id: "crypto",
    plate: "0.8 K Still",
    temp: "800 mK",
    title: "Quantum Cryptography & Security",
    lead: "Department of IT — Security & PQC",
    summary:
      "BB84 protocol simulation, eavesdropper detection rates, and lattice-based post-quantum migration.",
    projects: [
      "Interactive BB84 Eavesdropper Lab",
      "ML-KEM Readiness Audit for Campus Systems",
    ],
  },
  {
    id: "hardware",
    plate: "15 mK Mixing Chamber",
    temp: "15 mK",
    title: "Noise Modeling & Hardware Compilation",
    lead: "Department of IT — Architecture Group",
    summary:
      "Pulse-level noise models, qubit topology mapping, and SWAP overhead reduction for superconducting chips.",
    projects: [
      "Readout Error Mitigation Benchmarks",
      "Coupling-Map Aware Transpilation",
    ],
  },
];

/**
 * Note: Per governance rules, unconfirmed event dates are marked TBD until
 * management approval is recorded.
 */
export const UPCOMING_EVENTS = [
  {
    id: "fdp-quantum",
    date: "TBD (Pending Approval)",
    type: "FDP",
    title: "5-Day Faculty Development Program: Quantum Computing Foundations",
    venue: "MVSR Engineering College (Proposed)",
    status: "Proposal Stage",
  },
  {
    id: "talks-series",
    date: "TBD (Pending Approval)",
    type: "Talk",
    title: "Distinguished Lecture Series: Quantum Information & Algorithms",
    venue: "Department of IT Seminar Hall",
    status: "Planning",
  },
  {
    id: "workshop-qiskit",
    date: "TBD (Pending Approval)",
    type: "Workshop",
    title: "Hands-on Circuit Design with OpenQASM & Qiskit",
    venue: "IT Block Lab 3",
    status: "Planning",
  },
  {
    id: "hackathon-q",
    date: "TBD (Pending Approval)",
    type: "Hackathon",
    title: "MVSR Quantum Nexus Student Hackathon",
    venue: "MVSR Campus",
    status: "Proposed",
  },
  {
    id: "summit-nexus",
    date: "TBD (Long-Term)",
    type: "Summit",
    title: "MVSR Quantum Nexus Annual Symposium",
    venue: "Main Auditorium, MVSR Engineering College",
    status: "Long-Term Roadmap",
  },
];

export const RESOURCES_LIST = [
  {
    id: "res-ibm-learning",
    title: "IBM Quantum Learning",
    category: "Platform",
    level: "Beginner – Advanced",
    url: "https://learning.quantum.ibm.com/",
    description: "Official courses, Qiskit documentation, and interactive textbooks.",
  },
  {
    id: "res-nielsen-chuang",
    title: "Quantum Computation and Quantum Information (Nielsen & Chuang)",
    category: "Textbook",
    level: "Reference",
    url: "https://www.cambridge.org/",
    description: "Standard graduate reference for gates, entanglement, and error correction.",
  },
  {
    id: "res-nqm-india",
    title: "National Quantum Mission (DST, Government of India)",
    category: "Indian Organisation",
    level: "Policy & Grants",
    url: "https://dst.gov.in/",
    description: "India's national mission across quantum computing, communication, sensing, and materials.",
  },
  {
    id: "res-cdac-qsim",
    title: "C-DAC Quantum Computing Toolkit (QSim)",
    category: "Indian Organisation",
    level: "Simulator",
    url: "https://www.cdac.in/",
    description: "Indigenous quantum simulation initiative by C-DAC, IISc, and IIT Roorkee.",
  },
  {
    id: "res-tifr-iisc",
    title: "TIFR & IISc Quantum Technology Initiatives",
    category: "Indian Organisation",
    level: "Research",
    url: "https://www.iisc.ac.in/",
    description: "Leading Indian academic centres for superconducting qubits and quantum optics.",
  },
  {
    id: "res-cern-qti",
    title: "CERN Quantum Technology Initiative",
    category: "Global Organisation",
    level: "Research",
    url: "https://quantum.cern/",
    description: "Global collaboration on quantum computing, sensing, and communications for high-energy physics.",
  },
  {
    id: "res-pennylane",
    title: "PennyLane Quantum Codebook",
    category: "Platform",
    level: "Intermediate",
    url: "https://pennylane.ai/qml/",
    description: "Differentiable quantum programming and variational circuit tutorials.",
  },
];

export const PROPOSED_COURSES = [
  {
    code: "QN-101",
    title: "Linear Algebra & Quantum Mechanics for Computing",
    credits: 3,
    certificate: "Foundation Certificate",
    summary: "Vector spaces, tensor products, Dirac notation, and measurement postulates.",
  },
  {
    code: "QN-102",
    title: "Quantum Gates, Circuits & OpenQASM",
    credits: 3,
    certificate: "Circuit Design Certificate",
    summary: "Single/multi-qubit gates, universal gate sets, and circuit synthesis.",
  },
  {
    code: "QN-201",
    title: "Quantum Algorithms & Complexity",
    credits: 4,
    certificate: "Algorithms Certificate",
    summary: "Deutsch-Jozsa, Bernstein-Vazirani, Simon, QFT, Shor, and Grover search.",
  },
  {
    code: "QN-202",
    title: "Qiskit, Cirq & PennyLane Programming Lab",
    credits: 2,
    certificate: "Developer Certificate",
    summary: "Hands-on Python implementation, transpilation, and noise simulation.",
  },
  {
    code: "QN-301",
    title: "Quantum Error Correction & Fault Tolerance",
    credits: 3,
    certificate: "Error Correction Certificate",
    summary: "Bit-flip, phase-flip, Shor 9-qubit code, stabilizers, and surface codes.",
  },
  {
    code: "QN-302",
    title: "Quantum Cryptography & Post-Quantum Security",
    credits: 3,
    certificate: "Quantum Security Certificate",
    summary: "BB84, E91, Bell inequalities, and NIST ML-KEM / ML-DSA migration.",
  },
  {
    code: "QN-303",
    title: "Quantum Machine Learning & Variational Circuits",
    credits: 3,
    certificate: "QML Practitioner Certificate",
    summary: "VQE, QAOA, parameterized ansätze, and quantum kernel methods.",
  },
  {
    code: "QN-401",
    title: "Quantum Hardware & Cryogenic Engineering Overview",
    credits: 2,
    certificate: "Hardware Systems Certificate",
    summary: "Superconducting transmons, trapped ions, photonics, and dilution cryostats.",
  },
  {
    code: "QN-402",
    title: "Capstone Research Project & Seminar",
    credits: 4,
    certificate: "Honours Research Certificate",
    summary: "Faculty-mentored research problem with reproducible circuit notebook and viva.",
  },
];

export interface LabExperiment {
  id: string;
  number: string;
  title: string;
  preset: string;
  aim: string;
  theory: string;
  expectedOutput: string;
  worksheet: string[];
  vivaQuestions: string[];
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
  };
}

export const LAB_EXPERIMENTS: LabExperiment[] = [
  {
    id: "exp-1",
    number: "EXP-01",
    title: "Single-Qubit Superposition & Bloch Vector",
    preset: "superposition",
    aim: "Prepare an equal superposition state |+⟩ from |0⟩ using the Hadamard gate and verify 50/50 measurement probabilities.",
    theory:
      "The Hadamard gate maps |0⟩ → (|0⟩ + |1⟩)/√2, placing the Bloch vector along the +X axis (x=1, y=0, z=0).",
    expectedOutput: "Uniform distribution: ~50% |00⟩, ~50% |01⟩, ~50% |10⟩, ~50% |11⟩ for 2-qubit H⊗H.",
    worksheet: [
      "Place H on q0 and observe the Bloch sphere x, y, z coordinates.",
      "Run 1024 shots and record the empirical counts for each bitstring.",
      "Enable NISQ noise and note how readout error shifts the counts.",
    ],
    vivaQuestions: [
      "Why does measuring |+⟩ in the computational basis yield 50% |0⟩ and 50% |1⟩?",
      "What is the matrix representation of the Hadamard gate?",
    ],
    quiz: {
      question: "Where does the state |+⟩ lie on the Bloch sphere?",
      options: ["+Z pole", "+X equator", "-Z pole"],
      correctIndex: 1,
    },
  },
  {
    id: "exp-2",
    number: "EXP-02",
    title: "Quantum Phase & Interference (H–Z–H)",
    preset: "interference",
    aim: "Demonstrate destructive and constructive interference using the identity H·Z·H = X.",
    theory:
      "A Z gate flips the relative phase of |1⟩ by π. Sandwiched between two Hadamard gates, relative phase converts into a deterministic bit flip |0⟩ → |1⟩.",
    expectedOutput: "100% probability on state |1⟩ in the ideal simulator.",
    worksheet: [
      "Load the Interference preset and scrub step-by-step from Initial to H, Z, and final H.",
      "Observe that probabilities stay 50/50 after Z, yet the final H produces 100% |1⟩.",
    ],
    vivaQuestions: [
      "Why does a Z gate have no effect on |0⟩ probability when measured immediately?",
      "How does interference power quantum algorithms?",
    ],
    quiz: {
      question: "What is the equivalent single gate for the sequence H → Z → H?",
      options: ["Identity (I)", "Pauli-X", "Pauli-Y"],
      correctIndex: 1,
    },
  },
  {
    id: "exp-3",
    number: "EXP-03",
    title: "Entanglement & Bell State |Φ+⟩",
    preset: "bell",
    aim: "Generate a maximally entangled two-qubit Bell pair (|00⟩ + |11⟩)/√2 and verify correlated outcomes.",
    theory:
      "Applying H to q0 creates superposition; applying CNOT(q0 → q1) entangles the two qubits so neither has an independent pure state.",
    expectedOutput: "~50% |00⟩ and ~50% |11⟩; zero counts for |01⟩ and |10⟩ ideally.",
    worksheet: [
      "Inspect the Bloch sphere of q0 after the CNOT gate—notice its vector shrinks to the origin (0,0,0), indicating maximal entanglement.",
      "Toggle noise on and observe non-zero |01⟩ and |10⟩ leakage.",
    ],
    vivaQuestions: [
      "Why is the reduced Bloch vector length zero for a Bell pair qubit?",
      "Can entanglement transmit classical information faster than light?",
    ],
    quiz: {
      question: "Which two basis states appear in the ideal Bell state |Φ+⟩?",
      options: ["|01⟩ and |10⟩", "|00⟩ and |11⟩", "All four equally"],
      correctIndex: 1,
    },
  },
  {
    id: "exp-4",
    number: "EXP-04",
    title: "3-Qubit Bit-Flip Error Correction Code",
    preset: "bitflip",
    aim: "Encode 1 logical qubit into 3 physical qubits using CNOTs to protect against single-qubit X bit-flip errors.",
    theory:
      "By encoding |ψ⟩ = α|0⟩ + β|1⟩ into α|000⟩ + β|111⟩, a single X error on any qubit produces a distinct syndrome that majority-vote decoding can correct.",
    expectedOutput: "With an X error injected on q0, |100⟩ dominates; majority decoding recovers logical |0⟩.",
    worksheet: [
      "Load the Bit-Flip preset and observe the encoding CNOTs.",
      "Add an X gate on q1 to simulate a bit-flip error and inspect the resulting state.",
    ],
    vivaQuestions: [
      "Why can't we just clone an unknown quantum state to do repetition coding?",
      "What type of error does the 3-qubit bit-flip code NOT protect against?",
    ],
    quiz: {
      question: "Which theorem forbids copying an arbitrary unknown quantum state?",
      options: ["No-Cloning Theorem", "Heisenberg Principle", "Bell's Theorem"],
      correctIndex: 0,
    },
  },
];

export const SEARCH_INDEX = [
  { label: "Home — MVSR Quantum Nexus", href: "/", group: "Pages" },
  { label: "Foundations — Explainers & Classical vs Quantum", href: "/foundations", group: "Pages" },
  { label: "Circuit Studio — 10-Qubit Virtual Lab", href: "/lab", group: "Pages" },
  { label: "Learn — Six-Stage Roadmap", href: "/learn", group: "Pages" },
  { label: "Courses — 9 Proposed Courses & Certificates", href: "/courses", group: "Pages" },
  { label: "Research — Verticals & Projects", href: "/research", group: "Pages" },
  { label: "Publications — Papers & Collaboration Calls", href: "/publications", group: "Pages" },
  { label: "Events — FDP, Talks, Workshops, Hackathon & Summit", href: "/events", group: "Pages" },
  { label: "Resources — Textbooks, Indian & Global Orgs", href: "/resources", group: "Pages" },
  { label: "Digital Library — Reading Room", href: "/library", group: "Pages" },
  { label: "Quantum Ecosystem — NQM & Global Hubs", href: "/ecosystem", group: "Pages" },
  { label: "Internships — Student Research Tracks", href: "/internships", group: "Pages" },
  { label: "Media Gallery — Lab & Event Archive", href: "/gallery", group: "Pages" },
  { label: "Advisory Body & Governance", href: "/advisory", group: "Pages" },
  { label: "About — Vision, Mission & Governance", href: "/about", group: "Pages" },
  { label: "Member Dashboard", href: "/dashboard", group: "Portal" },
  { label: "Login & Roles Matrix", href: "/login", group: "Portal" },
  { label: "Admin & FDP Registrations", href: "/admin", group: "Portal" },
  ...LEARNING_STAGES.map((s) => ({
    label: `Stage ${s.stage}: ${s.title}`,
    href: `/learn#${s.id}`,
    group: "Curriculum",
  })),
  ...RESEARCH_VERTICALS.map((v) => ({
    label: `${v.plate}: ${v.title}`,
    href: `/research#${v.id}`,
    group: "Research",
  })),
];
