# MVSR Quantum Nexus: Advanced Frontend

## 1. Concept

A working quantum lab presented as a lab notebook. Advanced in what it does, calm in how it looks.

## 2. Visual system

| Name | Light | Dark | Use |
|---|---|---|---|
| Background (Frost) | `#EEF2F1` | `#0E2221` | Page |
| Text (Deep Teal) | `#12302F` | `#E6EEEC` | Text, header |
| Copper | `#A34E27` | `#E08A5F` | Buttons, gates |
| Plum | `#6B2D5C` | `#D99AC8` | Links, selection |
| Helium Blue | `#2F6F95` | `#7FC0E3` | State vector, diagrams |
| Brass | `#D4A62A` | `#E5BC4C` | Measurement results, fills only |

Fonts: Literata (headings), Atkinson Hyperlegible (body), Fira Code (code), KaTeX (equations).

## 3. Advanced experiences

| Feature | What the user does | Built with |
|---|---|---|
| Living hero circuit | Places gates, measures, sees tallies | SVG, Web Worker |
| 3D cryostat navigator | Scrolls or taps down the plates to open each vertical | React Three Fiber |
| Circuit studio | Edits up to 10 qubits; circuit, Qiskit code and OpenQASM stay in sync | dnd-kit, Monaco |
| Time scrubber | Steps gate by gate and watches amplitudes and phase change | D3, SVG |
| Bloch sphere | Rotates and inspects each gate's effect (single-qubit states) | Three.js |
| Noise toggle | Compares ideal and noisy results | Simulator |
| Learning map | Follows six connected stages that fill with progress | SVG |
| Command search | Presses Ctrl/Cmd + K to find any lesson, lab or link | cmdk |
| Margin assistant | Asks about the open lesson and sees cited answers | Streaming responses |
| Shareable circuits | Sends a link that reopens the same circuit | URL state, API |

## 4. Pages

| Page | Layout |
|---|---|
| Home | Headline and live circuit, next events, contents, cryostat |
| Learn | Learning map, then lesson with margin notes |
| Lab | Gate shelf, circuit, results; code drawer below |
| Research | Vertical filters, project and publication lists |
| Events | Date-ordered list and registration |
| Resources | Searchable, filterable table |
| Dashboard | Next lesson, saved circuits, registrations, approvals by role |
| Admin | Tables, editor with preview, approval queue |

## 5. Mobile

Gates are placed by tap, then tap on a wire. Panels become tabs. The 3D cryostat becomes a flat diagram on weak devices.

## 6. Not looking AI-generated

- No gradient blobs, particles, glass cards or stock quantum art.
- Real college photos and hand-drawn diagrams.
- Specific wording instead of slogans; the official hero headline stays.
- Motion only in response to the user.

## 7. Quality targets

WCAG 2.2 AA, full keyboard use, reduced motion, text descriptions of circuits, 360 px and up, main content under 2.5 s, 3D and editor lazy-loaded.

## 8. Stack

Next.js, React, TypeScript, Tailwind, Zustand, TanStack Query, React Hook Form, Zod, plus the libraries above.
