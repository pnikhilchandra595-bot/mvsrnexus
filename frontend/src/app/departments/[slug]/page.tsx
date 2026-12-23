"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { showToast } from "@/components/ToastHost";

interface DeptDetail {
  department: { slug: string; name: string; kind: string; lead: string; summary: string };
  posts: Array<{ id: number; post_type: string; title: string; description: string; event_date: string }>;
  forms: Array<{
    id: number;
    slug: string;
    title: string;
    activity_type: string;
    event_date: string;
    seat_limit: number;
    seats_left: number;
    eligibility: string;
    extra_fields: Array<{ name: string; label: string; required?: boolean }>;
  }>;
}

export default function DepartmentDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
  const [data, setData] = useState<DeptDetail | null>(null);
  const [answers, setAnswers] = useState<Record<string, Record<string, string>>>({});
  const [user, setUser] = useState<{ email: string; full_name: string } | null>(null);

  const load = () => {
    if (!slug) return;
    fetch(`${apiBase}/departments/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .catch(() => {});
  };

  useEffect(() => {
    load();
    try {
      const raw = localStorage.getItem("nexus_user");
      if (raw) setUser(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, [slug]);

  const handleRegister = async (formSlug: string) => {
    if (!user) return;
    const res = await fetch(`${apiBase}/registrations/forms/${formSlug}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_name: user.full_name,
        user_email: user.email,
        extra_answers: answers[formSlug] ?? {},
      }),
    });
    const out = await res.json();
    if (!res.ok) {
      showToast(out.detail ?? "Registration failed.");
      return;
    }
    showToast(`Registered (${out.status}) for ${out.title}`);
    load();
  };

  if (!data) {
    return (
      <div className="px-6 py-12 text-sm" style={{ color: "var(--text-muted)" }}>
        Loading department workspace...
      </div>
    );
  }

  return (
    <div className="w-full space-y-8 px-4 py-8 sm:px-8 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/departments" className="font-code text-xs underline" style={{ color: "var(--accent-helium)" }}>
            ← All Departments & Clubs
          </Link>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{data.department.name}</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            {data.department.summary} · Coordinator: {data.department.lead}
          </p>
        </div>
      </div>

      {/* Open Activity Registration Forms */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Open Activity Registrations</h2>
        {data.forms.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            No open registration forms for this {data.department.kind} yet.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {data.forms.map((f) => (
              <div
                key={f.id}
                className="nexus-card space-y-3 rounded-lg border p-5"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
              >
                <div className="flex items-center justify-between text-xs font-code">
                  <span className="uppercase" style={{ color: "var(--accent-helium)" }}>{f.activity_type}</span>
                  <span style={{ color: "var(--accent-brass)" }}>{f.seats_left}/{f.seat_limit} seats left</span>
                </div>
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {f.event_date} · Eligibility: {f.eligibility}
                </p>
                {f.extra_fields.map((field) => (
                  <input
                    key={field.name}
                    placeholder={field.label}
                    value={answers[f.slug]?.[field.name] ?? ""}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [f.slug]: { ...(prev[f.slug] ?? {}), [field.name]: e.target.value },
                      }))
                    }
                    className="w-full rounded border px-3 py-1.5 text-xs"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => handleRegister(f.slug)}
                  className="nexus-btn rounded-md px-4 py-2 text-xs font-semibold"
                  style={{ backgroundColor: "var(--accent-copper)", color: "var(--accent-copper-fg)" }}
                >
                  {f.seats_left === 0 ? "Join Waitlist" : "Register Now"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Department Posts */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Published Posts & Activities</h2>
        {data.posts.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            No published posts yet for {data.department.name}.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {data.posts.map((p) => (
              <div
                key={p.id}
                className="nexus-card rounded-lg border p-4"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
              >
                <span className="font-code text-xs uppercase" style={{ color: "var(--accent-helium)" }}>
                  {p.post_type} · {p.event_date || "Active"}
                </span>
                <h3 className="mt-1 font-semibold">{p.title}</h3>
                <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>{p.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
