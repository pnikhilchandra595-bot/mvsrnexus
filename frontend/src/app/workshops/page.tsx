"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Award, CheckCircle2, Users } from "lucide-react";
import { showToast } from "@/components/ToastHost";

interface WorkshopItem {
  slug: string;
  title: string;
  date: string;
  venue: string;
  capacity: number;
  materials_url: string;
  registered_count: number;
  waitlisted_count: number;
  seats_left: number;
  signups: Array<{ id: number; user_name: string; user_email: string; status: string }>;
}

export default function WorkshopsPage() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
  const [workshops, setWorkshops] = useState<WorkshopItem[]>([]);
  const [user, setUser] = useState<{ email: string; full_name: string; role: string } | null>(null);
  const [lastCert, setLastCert] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await fetch(`${apiBase}/workshops`);
      if (res.ok) {
        const data = await res.json();
        setWorkshops(data.workshops ?? []);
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

  const isStaff = user && ["admin", "faculty", "coordinator", "hod"].includes(user.role);

  const handleSignup = async (slug: string) => {
    if (!user) return;
    const res = await fetch(`${apiBase}/workshops/${slug}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_name: user.full_name, user_email: user.email }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.detail ?? "Could not sign up.");
      return;
    }
    showToast(`Workshop status: ${data.status}`);
    load();
  };

  const handleAttendance = async (slug: string, email: string) => {
    const token = localStorage.getItem("nexus_token") ?? "";
    const res = await fetch(`${apiBase}/workshops/${slug}/attendance`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      credentials: "include",
      body: JSON.stringify({ user_email: email }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.detail ?? "Attendance update failed.");
      return;
    }
    setLastCert(data.certificate_code);
    showToast(`Attended & Certificate issued: ${data.certificate_code}`);
    load();
  };

  return (
    <div className="w-full space-y-8 px-4 py-8 sm:px-8 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
            Hands-On Training
          </p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Workshops & Attendance</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            Seat-limited practical sessions with automatic waitlist and verified completion certificates.
          </p>
        </div>

        {lastCert && (
          <Link
            href={`/verify/${lastCert}`}
            className="nexus-btn inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold no-underline"
            style={{ backgroundColor: "var(--accent-brass)", color: "#12302F" }}
          >
            <Award className="h-4 w-4" />
            Verify Issued Certificate: {lastCert}
          </Link>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {workshops.map((w) => {
          const mySignup = user ? w.signups.find((s) => s.user_email === user.email.toLowerCase()) : null;
          return (
            <div
              key={w.slug}
              className="nexus-card flex flex-col justify-between rounded-lg border p-5"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-code">
                  <span style={{ color: "var(--accent-helium)" }}>{w.date}</span>
                  <span
                    className="rounded-full border px-2 py-0.5"
                    style={{ borderColor: "var(--border-strong)", color: "var(--accent-brass)" }}
                  >
                    {w.seats_left} / {w.capacity} seats left
                  </span>
                </div>
                <h2 className="text-lg font-semibold">{w.title}</h2>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Venue: {w.venue}
                </p>
                <div className="flex items-center gap-3 pt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {w.registered_count} registered
                  </span>
                  {w.waitlisted_count > 0 && <span>· {w.waitlisted_count} waitlisted</span>}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4" style={{ borderColor: "var(--border-subtle)" }}>
                {mySignup ? (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold"
                    style={{ backgroundColor: "var(--bg-elevated)", color: "var(--accent-helium)" }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {mySignup.status}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSignup(w.slug)}
                    className="nexus-btn rounded-md px-3.5 py-1.5 text-xs font-semibold"
                    style={{ backgroundColor: "var(--accent-copper)", color: "var(--accent-copper-fg)" }}
                  >
                    {w.seats_left === 0 ? "Join Waitlist" : "Reserve Seat"}
                  </button>
                )}

                <Link
                  href={w.materials_url}
                  className="rounded-md border px-3 py-1.5 text-xs font-medium no-underline"
                  style={{ borderColor: "var(--border-strong)", color: "var(--text-teal)" }}
                >
                  Lab Materials
                </Link>
              </div>

              {isStaff && w.signups.length > 0 && (
                <div className="mt-4 space-y-1.5 border-t pt-3" style={{ borderColor: "var(--border-subtle)" }}>
                  <p className="font-code text-[11px] font-semibold uppercase" style={{ color: "var(--text-muted)" }}>
                    Faculty Attendance Roster
                  </p>
                  {w.signups.map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate">{s.user_name} ({s.status})</span>
                      {s.status !== "Attended" && (
                        <button
                          type="button"
                          onClick={() => handleAttendance(w.slug, s.user_email)}
                          className="rounded border px-2 py-0.5 text-[11px] font-semibold"
                          style={{ borderColor: "var(--accent-helium)", color: "var(--accent-helium)" }}
                        >
                          Mark Attended + Issue Cert
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
