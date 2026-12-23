"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { showToast } from "@/components/ToastHost";

interface MyRegItem {
  category: string;
  title: string;
  department_slug: string;
  date: string;
  status: string;
  href: string;
}

interface OpenForm {
  id: number;
  slug: string;
  title: string;
  activity_type: string;
  department_slug: string;
  event_date: string;
  seat_limit: number;
  seats_left: number;
  eligibility: string;
  extra_fields: Array<{ name: string; label: string }>;
}

export default function MyRegistrationsPage() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
  const [mine, setMine] = useState<MyRegItem[]>([]);
  const [forms, setForms] = useState<OpenForm[]>([]);
  const [user, setUser] = useState<{ email: string; full_name: string } | null>(null);

  const load = async () => {
    const token = localStorage.getItem("nexus_token") ?? "";
    try {
      const [meRes, formsRes] = await Promise.all([
        fetch(`${apiBase}/me/registrations`, { headers: { Authorization: `Bearer ${token}` }, credentials: "include" }),
        fetch(`${apiBase}/registrations/forms`),
      ]);
      if (meRes.ok) {
        const d = await meRes.json();
        setMine(d.registrations ?? []);
      }
      if (formsRes.ok) {
        const d = await formsRes.json();
        setForms(d.forms ?? []);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
    try {
      const raw = localStorage.getItem("nexus_user");
      if (raw) setUser(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const handleQuickRegister = async (form: OpenForm) => {
    if (!user) return;
    const res = await fetch(`${apiBase}/registrations/forms/${form.slug}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_name: user.full_name, user_email: user.email }),
    });
    const out = await res.json();
    if (res.ok) {
      showToast(`${out.status}: ${out.title}`);
      load();
    } else {
      showToast(out.detail ?? "Could not register.");
    }
  };

  return (
    <div className="w-full space-y-8 px-4 py-8 sm:px-8 lg:px-10">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Unified Registration Hub
        </p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">My Registrations</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Everything you have signed up for across FDPs, workshops, department events, and student chapter roles.
        </p>
      </div>

      {/* User's Registrations */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Your Active Signups ({mine.length})</h2>
        {mine.length === 0 ? (
          <div className="rounded-lg border p-5 text-sm" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)", color: "var(--text-muted)" }}>
            You haven&apos;t registered for any activities yet. Explore <Link href="/events" className="underline" style={{ color: "var(--accent-helium)" }}>FDP & Events</Link>, <Link href="/workshops" className="underline" style={{ color: "var(--accent-helium)" }}>Workshops</Link>, or <Link href="/departments" className="underline" style={{ color: "var(--accent-helium)" }}>Departments</Link>.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {mine.map((item, idx) => (
              <Link
                key={`${item.title}-${idx}`}
                href={item.href}
                className="nexus-card rounded-lg border p-4 no-underline"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
              >
                <div className="flex items-center justify-between text-xs font-code">
                  <span className="uppercase" style={{ color: "var(--accent-helium)" }}>{item.category}</span>
                  <span style={{ color: "var(--accent-brass)" }}>{item.status}</span>
                </div>
                <h3 className="mt-1 font-semibold">{item.title}</h3>
                <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  Dept/Club: {item.department_slug.toUpperCase()} · {item.date}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Open Unified Forms */}
      {forms.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Open College-Wide Registrations</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {forms.map((f) => (
              <div
                key={f.id}
                className="nexus-card flex flex-col justify-between rounded-lg border p-4"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-code">
                    <span className="uppercase" style={{ color: "var(--accent-helium)" }}>{f.activity_type}</span>
                    <span style={{ color: "var(--accent-brass)" }}>{f.seats_left}/{f.seat_limit} left</span>
                  </div>
                  <h3 className="mt-1 font-semibold">{f.title}</h3>
                  <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                    {f.department_slug.toUpperCase()} · {f.event_date}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleQuickRegister(f)}
                  className="nexus-btn mt-4 rounded-md px-3 py-1.5 text-xs font-semibold"
                  style={{ backgroundColor: "var(--accent-copper)", color: "var(--accent-copper-fg)" }}
                >
                  {f.seats_left === 0 ? "Join Waitlist" : "One-Click Register"}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
