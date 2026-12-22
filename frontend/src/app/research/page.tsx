"use client";

import { useState } from "react";
import Link from "next/link";
import { RESEARCH_VERTICALS } from "@/lib/data/curriculum";

export default function ResearchPage() {
  const [filter, setFilter] = useState<string>("all");

  const visible =
    filter === "all"
      ? RESEARCH_VERTICALS
      : RESEARCH_VERTICALS.filter((v) => v.id === filter);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
            Research Repository
          </p>
          <h1 className="mt-1 text-3xl font-semibold">Research Verticals & Projects</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            Four research verticals spanning algorithms, quantum machine learning, cryptography, and
            hardware compilation.
          </p>
        </div>
        <Link
          href="/publications"
          className="text-sm font-semibold underline underline-offset-4"
          style={{ color: "var(--accent-plum)" }}
        >
          Papers & Collaboration Calls →
        </Link>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by vertical">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className="rounded border px-3 py-1.5 text-xs font-semibold"
          style={{
            borderColor: filter === "all" ? "var(--accent-copper)" : "var(--border-subtle)",
            backgroundColor: filter === "all" ? "var(--accent-copper)" : "var(--bg-surface)",
            color: filter === "all" ? "var(--accent-copper-fg)" : "var(--text-teal)",
          }}
        >
          All Verticals
        </button>
        {RESEARCH_VERTICALS.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setFilter(v.id)}
            className="rounded border px-3 py-1.5 text-xs font-semibold"
            style={{
              borderColor: filter === v.id ? "var(--accent-copper)" : "var(--border-subtle)",
              backgroundColor: filter === v.id ? "var(--accent-copper)" : "var(--bg-surface)",
              color: filter === v.id ? "var(--accent-copper-fg)" : "var(--text-teal)",
            }}
          >
            {v.title}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {visible.map((v) => (
          <section
            key={v.id}
            id={v.id}
            className="rounded-lg border p-5"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-code font-semibold" style={{ color: "var(--accent-helium)" }}>
                {v.plate}
              </span>
              <span style={{ color: "var(--text-muted)" }}>{v.lead}</span>
            </div>
            <h2 className="mt-2 text-xl font-semibold">{v.title}</h2>
            <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
              {v.summary}
            </p>
            <div className="mt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Active Projects
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {v.projects.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
