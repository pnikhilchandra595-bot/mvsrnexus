"use client";

import { useState } from "react";
import Link from "next/link";
import { RESEARCH_VERTICALS } from "@/lib/data/curriculum";

export function CryostatNavigator() {
  const [selectedId, setSelectedId] = useState(RESEARCH_VERTICALS[0].id);
  const active =
    RESEARCH_VERTICALS.find((v) => v.id === selectedId) ?? RESEARCH_VERTICALS[0];

  return (
    <div
      className="grid gap-6 rounded-lg border p-5 md:grid-cols-12"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-surface)",
      }}
    >
      {/* Interactive plate stack (works cleanly on desktop, mobile, and reduced motion) */}
      <div className="md:col-span-5">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          Dilution Refrigerator Plates
        </p>
        <div className="flex flex-col items-center gap-2.5" role="tablist" aria-label="Cryostat stages">
          {RESEARCH_VERTICALS.map((vertical, idx) => {
            const isSelected = vertical.id === active.id;
            const widthClass =
              idx === 0
                ? "w-full"
                : idx === 1
                ? "w-11/12"
                : idx === 2
                ? "w-10/12"
                : "w-9/12";

            return (
              <button
                key={vertical.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedId(vertical.id)}
                className={`${widthClass} flex items-center justify-between rounded border px-4 py-3 text-left transition-colors`}
                style={{
                  borderColor: isSelected ? "var(--accent-copper)" : "var(--border-strong)",
                  backgroundColor: isSelected ? "var(--bg-elevated)" : "var(--bg-frost)",
                  borderLeftWidth: isSelected ? "4px" : "1px",
                }}
              >
                <div>
                  <span className="font-code text-xs font-semibold" style={{ color: "var(--accent-helium)" }}>
                    {vertical.plate}
                  </span>
                  <p className="text-sm font-semibold">{vertical.title}</p>
                </div>
                <span className="font-code text-xs" style={{ color: "var(--text-muted)" }}>
                  {vertical.temp}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected vertical details */}
      <div
        className="flex flex-col justify-between rounded-lg border p-5 md:col-span-7"
        role="tabpanel"
        style={{
          borderColor: "var(--border-subtle)",
          backgroundColor: "var(--bg-elevated)",
        }}
      >
        <div>
          <div className="flex items-center justify-between">
            <span className="font-code text-xs font-semibold" style={{ color: "var(--accent-helium)" }}>
              {active.plate} ({active.temp})
            </span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {active.lead}
            </span>
          </div>

          <h3 className="mt-2 text-xl font-semibold">{active.title}</h3>
          <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
            {active.summary}
          </p>

          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              Active Projects
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {active.projects.map((proj) => (
                <li key={proj}>{proj}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6">
          <Link
            href={`/research#${active.id}`}
            className="inline-block text-sm font-semibold underline underline-offset-4"
            style={{ color: "var(--accent-plum)" }}
          >
            Open {active.title} vertical →
          </Link>
        </div>
      </div>
    </div>
  );
}
