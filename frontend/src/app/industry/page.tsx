"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface PostItem {
  id: number;
  title: string;
  description: string;
  event_date: string;
  attachment_url: string;
}

const INDUSTRY_PILLARS = [
  { title: "MoUs & Research Partnerships", status: "Proposed", desc: "Joint problem statements with quantum software and semiconductor partners." },
  { title: "Industry-Mentored Internships", status: "Open Track", desc: "6-week and semester-long student projects on QML and post-quantum security." },
  { title: "Expert Talks & Fireside Sessions", status: "Upcoming", desc: "Invited practitioners from Indian NQM hubs and industry labs." },
];

export default function IndustryPage() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
  const [posts, setPosts] = useState<PostItem[]>([]);

  useEffect(() => {
    fetch(`${apiBase}/posts?post_type=industry`)
      .then((r) => (r.ok ? r.json() : { posts: [] }))
      .then((d) => setPosts(d.posts ?? []))
      .catch(() => {});
  }, [apiBase]);

  return (
    <div className="w-full space-y-8 px-4 py-8 sm:px-8 lg:px-10">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Industry, MoUs & Careers
        </p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Industry Connect</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Connecting MVSR IT students and faculty with quantum industry partners, internships, and expert talks.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {INDUSTRY_PILLARS.map((p) => (
          <div
            key={p.title}
            className="nexus-card rounded-lg border p-5"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <span className="font-code text-[11px] font-semibold" style={{ color: "var(--accent-brass)" }}>
              {p.status}
            </span>
            <h2 className="mt-1 text-base font-semibold">{p.title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {p.desc}
            </p>
          </div>
        ))}
      </div>

      {posts.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Latest Industry Opportunities</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {posts.map((post) => (
              <div
                key={post.id}
                className="nexus-card rounded-lg border p-4"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
              >
                <div className="font-code text-xs" style={{ color: "var(--accent-helium)" }}>
                  {post.event_date || "Published"}
                </div>
                <h3 className="mt-1 font-semibold">{post.title}</h3>
                <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>{post.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <Link
        href="/internships"
        className="nexus-btn inline-block rounded-md px-4 py-2 text-sm font-semibold no-underline"
        style={{ backgroundColor: "var(--accent-copper)", color: "var(--accent-copper-fg)" }}
      >
        View Student Internship Tracks
      </Link>
    </div>
  );
}
