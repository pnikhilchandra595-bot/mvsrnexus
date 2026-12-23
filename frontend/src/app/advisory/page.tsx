"use client";

import { useState } from "react";
import { TornPaperDivider } from "@/components/TornPaperDivider";

interface AdvisorMember {
  name: string;
  initials: string;
  designation: string;
  organization: string;
  subgroup: string;
  status: string;
  photoUrl?: string;
}

interface AdvisoryGroup {
  id: string;
  title: string;
  kicker: string;
  accent: string;
  subgroups: Array<{
    name: string;
    members: AdvisorMember[];
  }>;
}

const ADVISORY_STRUCTURE: AdvisoryGroup[] = [
  {
    id: "international",
    title: "International Advisory Board",
    kicker: "GLOBAL QUANTUM SCHOLARS",
    accent: "#22d3ee",
    subgroups: [
      {
        name: "Global Academic Chairs",
        members: [
          {
            name: "To be nominated",
            initials: "IA",
            designation: "International Quantum Computing Chair",
            organization: "Global Partner University (Proposed)",
            subgroup: "Global Academic Chairs",
            status: "Pending Written Consent",
          },
          {
            name: "To be nominated",
            initials: "QR",
            designation: "Quantum Information & Cryptography Advisor",
            organization: "European / North American Research Hub (Proposed)",
            subgroup: "Global Academic Chairs",
            status: "Pending Written Consent",
          },
        ],
      },
      {
        name: "International Research Fellows",
        members: [
          {
            name: "To be nominated",
            initials: "RF",
            designation: "Visiting Quantum Algorithms Fellow",
            organization: "CERN QTI / Global Partner (Proposed)",
            subgroup: "International Research Fellows",
            status: "Proposed",
          },
        ],
      },
    ],
  },
  {
    id: "national",
    title: "National (Senior) Advisory Board",
    kicker: "INDIAN NQM & PREMIER INSTITUTES",
    accent: "#facc15",
    subgroups: [
      {
        name: "Senior Academic Advisors (IISc / IITs / TIFR)",
        members: [
          {
            name: "To be nominated",
            initials: "NA",
            designation: "Senior Professor · Quantum Information",
            organization: "Premier Indian Institute (Proposed)",
            subgroup: "Senior Academic Advisors",
            status: "Pending Written Consent",
          },
          {
            name: "To be nominated",
            initials: "QC",
            designation: "Senior Advisor · Post-Quantum Security",
            organization: "National Research Centre (Proposed)",
            subgroup: "Senior Academic Advisors",
            status: "Pending Written Consent",
          },
        ],
      },
      {
        name: "National Lab & NQM Representatives",
        members: [
          {
            name: "To be nominated",
            initials: "NQ",
            designation: "Principal Scientist · QSim / NQM",
            organization: "C-DAC / DST NQM Hub (Proposed)",
            subgroup: "National Lab Representatives",
            status: "Proposed",
          },
        ],
      },
    ],
  },
  {
    id: "industry",
    title: "Industry Advisory Board",
    kicker: "QUANTUM CLOUD, HARDWARE & STARTUPS",
    accent: "#ec4899",
    subgroups: [
      {
        name: "Quantum Software & Cloud Platforms",
        members: [
          {
            name: "To be nominated",
            initials: "IS",
            designation: "Quantum Solutions Architect",
            organization: "Enterprise Quantum Cloud Partner (Proposed)",
            subgroup: "Quantum Software & Cloud",
            status: "Pending Written Consent",
          },
        ],
      },
      {
        name: "Hardware, Cybersecurity & Startups",
        members: [
          {
            name: "To be nominated",
            initials: "IH",
            designation: "VP Engineering · PQC & Hardware",
            organization: "Indian DeepTech / Quantum Startup (Proposed)",
            subgroup: "Hardware & Cybersecurity",
            status: "Proposed",
          },
        ],
      },
    ],
  },
  {
    id: "organising",
    title: "Organising Committee",
    kicker: "MVSR INSTITUTIONAL & DEPARTMENT TEAM",
    accent: "#a855f7",
    subgroups: [
      {
        name: "Patron & Institutional Leadership",
        members: [
          {
            name: "Management & Principal",
            initials: "MP",
            designation: "Chief Patrons",
            organization: "MVSR Engineering College (Autonomous)",
            subgroup: "Patron & Leadership",
            status: "Pending Management Approval",
          },
          {
            name: "Head of Department (IT)",
            initials: "HD",
            designation: "Conference & Forum Chair",
            organization: "Department of IT, MVSR",
            subgroup: "Patron & Leadership",
            status: "Pending Formal Sign-Off",
          },
        ],
      },
      {
        name: "Conveners & Program Chairs",
        members: [
          {
            name: "IT Faculty Coordinators",
            initials: "FC",
            designation: "Conveners · QUANTUM 360 & Conference",
            organization: "Department of IT, MVSR",
            subgroup: "Conveners & Program Chairs",
            status: "Proposed",
          },
          {
            name: "Technical Program Committee",
            initials: "TP",
            designation: "Paper Review & Track Chairs",
            organization: "Department of IT & Allied Depts, MVSR",
            subgroup: "Technical Program Committee",
            status: "To be nominated",
          },
        ],
      },
      {
        name: "Publication, Web & Student Logistics",
        members: [
          {
            name: "Web & Virtual Lab Team",
            initials: "WL",
            designation: "Portal, Simulator & Registration Systems",
            organization: "MVSR Quantum Nexus Team",
            subgroup: "Publication, Web & Logistics",
            status: "Proposed",
          },
          {
            name: "Student Chapter Leads",
            initials: "SC",
            designation: "Hospitality, Publicity & Hackathon Ops",
            organization: "MVSR IT Student Chapter (Proposed)",
            subgroup: "Publication, Web & Logistics",
            status: "To be nominated",
          },
        ],
      },
    ],
  },
];

export default function AdvisoryPage() {
  const [activeTab, setActiveTab] = useState<string>("all");

  const visibleGroups = ADVISORY_STRUCTURE.filter(
    (g) => activeTab === "all" || g.id === activeTab
  );

  return (
    <div className="w-full space-y-0">
      <section
        className="halftone-bg px-4 py-10 text-white sm:px-8 lg:px-10"
        style={{ background: "linear-gradient(135deg, #060813 0%, #3b0764 100%)" }}
      >
        <p className="font-code text-xs font-bold uppercase tracking-widest text-amber-300">
          Governance, Conference &amp; Ethics
        </p>
        <h1 className="mt-1 text-4xl text-white sm:text-5xl">
          Advisory Body &amp; <span style={{ color: "#facc15" }}>Organising Committee</span>
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-200">
          Structured across International, National (Senior), Industry Advisory Boards, and the MVSR
          Organising Committee. Individual portraits, names, and external affiliations are published
          only after written consent and management approval.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { id: "all", label: "All Boards" },
            { id: "international", label: "International" },
            { id: "national", label: "National (Senior)" },
            { id: "industry", label: "Industry" },
            { id: "organising", label: "Organising Committee" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="comic-btn rounded px-3.5 py-1.5 text-xs"
              style={{
                backgroundColor: activeTab === tab.id ? "#facc15" : "#0b0f1e",
                color: activeTab === tab.id ? "#09090b" : "#ffffff",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>
      <TornPaperDivider fill="var(--bg-frost)" className="-mt-5 sm:-mt-7" />

      <div className="w-full space-y-10 px-4 py-8 sm:px-8 lg:px-10">
        {visibleGroups.map((group) => (
          <section key={group.id} className="space-y-5">
            <div className="border-b-2 pb-2" style={{ borderColor: group.accent }}>
              <span className="font-code text-xs font-bold uppercase tracking-widest" style={{ color: group.accent }}>
                {group.kicker}
              </span>
              <h2 className="mt-0.5 text-3xl">{group.title}</h2>
            </div>

            <div className="space-y-6">
              {group.subgroups.map((sub) => (
                <div key={sub.name} className="space-y-3">
                  <h3 className="font-code text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
                    ▸ Subgroup: {sub.name}
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {sub.members.map((m, idx) => (
                      <div
                        key={`${sub.name}-${idx}`}
                        className="nexus-card flex items-start gap-4 rounded-lg border p-4"
                        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
                      >
                        {/* Comic-framed portrait / avatar slot */}
                        <div
                          className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-black font-code text-lg font-bold shadow-[3px_3px_0_#7c3aed]"
                          style={{ backgroundColor: group.accent, color: "#09090b" }}
                        >
                          {m.photoUrl ? (
                            <img src={m.photoUrl} alt={m.name} className="h-full w-full object-cover" />
                          ) : (
                            <span>{m.initials}</span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <span
                            className="inline-block rounded-full border px-2 py-0.5 font-code text-[10px] font-bold uppercase"
                            style={{ borderColor: "var(--border-strong)", color: "var(--accent-brass)" }}
                          >
                            {m.status}
                          </span>
                          <h4 className="text-base font-bold leading-snug">{m.name}</h4>
                          <p className="text-xs font-medium" style={{ color: "var(--accent-helium)" }}>
                            {m.designation}
                          </p>
                          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                            {m.organization}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
