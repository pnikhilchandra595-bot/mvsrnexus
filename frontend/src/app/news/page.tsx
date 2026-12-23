"use client";

import { useEffect, useState } from "react";

interface NewsPost {
  id: number;
  title: string;
  description: string;
  event_date: string;
  created_at: string;
}

const DEFAULT_ANNOUNCEMENTS = [
  {
    id: 0,
    title: "QUANTUM 360: 5-Day FDP Prototype Portal Ready",
    description: "Registration, Circuit Studio (10 qubits), Pyodide runner, and AI Margin Assistant are active for review.",
    event_date: "Prototype Release",
  },
  {
    id: -1,
    title: "Student Chapter Ambassador Applications Open",
    description: "IT-A, IT-B, and IT-C students can apply for Class Ambassador and Technical Lead roles.",
    event_date: "Proposed",
  },
];

export default function NewsPage() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
  const [posts, setPosts] = useState<NewsPost[]>([]);

  useEffect(() => {
    fetch(`${apiBase}/posts?post_type=news`)
      .then((r) => (r.ok ? r.json() : { posts: [] }))
      .then((d) => setPosts(d.posts ?? []))
      .catch(() => {});
  }, [apiBase]);

  const items = posts.length > 0 ? posts : DEFAULT_ANNOUNCEMENTS;

  return (
    <div className="w-full space-y-8 px-4 py-8 sm:px-8 lg:px-10">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Announcements & Digest
        </p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">News & Updates</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Approved announcements published through the MVSR Quantum Nexus central posting flow.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <article
            key={item.id}
            className="nexus-card rounded-lg border p-5"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <span className="font-code text-xs font-semibold" style={{ color: "var(--accent-brass)" }}>
              {item.event_date || "Announcement"}
            </span>
            <h2 className="mt-1 text-lg font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {item.description}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
