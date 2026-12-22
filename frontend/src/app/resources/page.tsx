"use client";

import { useState } from "react";
import { RESOURCES_LIST } from "@/lib/data/curriculum";

export default function ResourcesPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = ["All", ...Array.from(new Set(RESOURCES_LIST.map((r) => r.category)))];
  const filtered = RESOURCES_LIST.filter((r) => {
    const matchesCat = category === "All" || r.category === category;
    const q = query.toLowerCase();
    const matchesQuery =
      !q || r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Digital Library & Ecosystem
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Resources</h1>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter resources..."
          aria-label="Filter resources"
          className="w-full max-w-xs rounded border px-3 py-1.5 text-sm"
          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
        />

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className="rounded border px-3 py-1.5 text-xs font-semibold"
              style={{
                borderColor: category === cat ? "var(--accent-copper)" : "var(--border-subtle)",
                backgroundColor: category === cat ? "var(--accent-copper)" : "var(--bg-surface)",
                color: category === cat ? "var(--accent-copper-fg)" : "var(--text-teal)",
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border" style={{ borderColor: "var(--border-subtle)" }}>
        <table className="w-full text-left text-sm">
          <thead style={{ backgroundColor: "var(--bg-surface)" }}>
            <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
              <th className="px-4 py-3 font-semibold">Resource</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Level</th>
              <th className="px-4 py-3 font-semibold">Link</th>
            </tr>
          </thead>
          <tbody style={{ backgroundColor: "var(--bg-elevated)" }}>
            {filtered.map((res) => (
              <tr key={res.id} className="border-b last:border-b-0" style={{ borderColor: "var(--border-subtle)" }}>
                <td className="px-4 py-3">
                  <p className="font-semibold">{res.title}</p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {res.description}
                  </p>
                </td>
                <td className="px-4 py-3 font-code text-xs">{res.category}</td>
                <td className="px-4 py-3 text-xs">{res.level}</td>
                <td className="px-4 py-3 text-xs">
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold underline"
                    style={{ color: "var(--accent-plum)" }}
                  >
                    Visit ↗
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
