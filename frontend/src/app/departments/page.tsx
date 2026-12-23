"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Building2 } from "lucide-react";

interface DeptSummary {
  slug: string;
  name: string;
  kind: "department" | "club";
  lead: string;
  summary: string;
  post_count: number;
  open_registrations: number;
}

export default function DepartmentsPage() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
  const [items, setItems] = useState<DeptSummary[]>([]);
  const [filter, setFilter] = useState<"all" | "department" | "club">("all");

  useEffect(() => {
    fetch(`${apiBase}/departments`)
      .then((r) => (r.ok ? r.json() : { departments: [] }))
      .then((d) => setItems(d.departments ?? []))
      .catch(() => {});
  }, [apiBase]);

  const visible = items.filter((i) => filter === "all" || i.kind === filter);

  return (
    <div className="w-full space-y-8 px-4 py-8 sm:px-8 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
            MVSR College-Wide Activities
          </p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Departments & Clubs</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            Every department and student club publishes its own posts, workshops, and activity registrations here.
          </p>
        </div>

        <div className="flex rounded-lg border p-1" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}>
          {(["all", "department", "club"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className="rounded px-3 py-1 text-xs font-semibold capitalize"
              style={{
                backgroundColor: filter === tab ? "var(--accent-copper)" : "transparent",
                color: filter === tab ? "var(--accent-copper-fg)" : "var(--text-muted)",
              }}
            >
              {tab === "all" ? "All" : tab === "department" ? "Departments" : "Clubs"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((d) => (
          <Link
            key={d.slug}
            href={`/departments/${d.slug}`}
            className="nexus-card group flex flex-col justify-between rounded-lg border p-5 no-underline"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <div>
              <div className="flex items-center justify-between text-xs font-code">
                <span className="inline-flex items-center gap-1 uppercase" style={{ color: "var(--accent-helium)" }}>
                  <Building2 className="h-3.5 w-3.5" /> {d.kind}
                </span>
                <span style={{ color: "var(--accent-brass)" }}>
                  {d.open_registrations} open · {d.post_count} posts
                </span>
              </div>
              <h2 className="mt-2 text-lg font-semibold">{d.name}</h2>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {d.summary}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs" style={{ borderColor: "var(--border-subtle)" }}>
              <span style={{ color: "var(--text-muted)" }}>{d.lead}</span>
              <span className="inline-flex items-center gap-1 font-semibold" style={{ color: "var(--accent-helium)" }}>
                Open Page <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
