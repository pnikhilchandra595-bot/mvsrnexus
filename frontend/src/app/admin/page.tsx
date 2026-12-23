"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { showToast } from "@/components/ToastHost";

interface FdpReg {
  id: number;
  name: string;
  email: string;
  phone: string;
  designation: string;
  department: string;
  institution: string;
  status: string;
}

interface ReportStats {
  fdp_registrations: number;
  workshop_signups: number;
  workshop_attended: number;
  hackathon_teams: number;
  chapter_applications: number;
  certificates_issued: number;
  published_posts: number;
  pending_posts: number;
}

interface CentralPostItem {
  id: number;
  post_type: string;
  title: string;
  description: string;
  event_date: string;
  author_email: string;
  status: string;
}

type ApprovalStatus = "Draft" | "Submitted" | "Approved" | "Published";

interface QueueItem {
  id: string;
  title: string;
  author: string;
  role: string;
  status: ApprovalStatus;
}

const INITIAL_QUEUE: QueueItem[] = [
  {
    id: "q1",
    title: "Stage 4: Grover Amplitude Amplification Notes",
    author: "Dr. B. Faculty",
    role: "Faculty",
    status: "Submitted",
  },
  {
    id: "q2",
    title: "FDP 5-Day Schedule & ₹43,000 Budget Proposal",
    author: "IT Coordinator",
    role: "Coordinator",
    status: "Approved",
  },
  {
    id: "q3",
    title: "BB84 Eavesdropper Lab Worksheet",
    author: "Security Group",
    role: "External researcher",
    status: "Draft",
  },
];

export default function AdminPage() {
  const [queue, setQueue] = useState<QueueItem[]>(INITIAL_QUEUE);
  const [registrations, setRegistrations] = useState<FdpReg[]>([]);
  const [authError, setAuthError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [reports, setReports] = useState<ReportStats | null>(null);
  const [posts, setPosts] = useState<CentralPostItem[]>([]);
  const [postType, setPostType] = useState("news");
  const [postTitle, setPostTitle] = useState("");
  const [postDesc, setPostDesc] = useState("");
  const [postDate, setPostDate] = useState("");
  const [certName, setCertName] = useState("");
  const [certEmail, setCertEmail] = useState("");
  const [certProg, setCertProg] = useState("QUANTUM 360 FDP");

  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

  const loadAdminExtras = async (t: string) => {
    try {
      const [repRes, postsRes] = await Promise.all([
        fetch(`${apiBase}/admin/reports`, { headers: { Authorization: `Bearer ${t}` }, credentials: "include" }),
        fetch(`${apiBase}/posts?include_all=true`, { headers: { Authorization: `Bearer ${t}` }, credentials: "include" }),
      ]);
      if (repRes.ok) setReports(await repRes.json());
      if (postsRes.ok) {
        const d = await postsRes.json();
        setPosts(d.posts ?? []);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const t = localStorage.getItem("nexus_token");
    setToken(t);
    if (!t) {
      setAuthError("Sign in as Administrator, Coordinator, or HoD to view FDP registrations.");
      return;
    }

    fetch(`${apiBase}/fdp/registrations`, {
      headers: { Authorization: `Bearer ${t}` },
      credentials: "include",
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setAuthError(data.detail ?? "Admin/Coordinator access required.");
          return;
        }
        setRegistrations(await res.json());
        setAuthError(null);
        loadAdminExtras(t);
      })
      .catch(() => setAuthError("Backend not reachable on port 8000."));
  }, [apiBase]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const res = await fetch(`${apiBase}/posts`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      credentials: "include",
      body: JSON.stringify({
        post_type: postType,
        title: postTitle,
        description: postDesc,
        event_date: postDate,
      }),
    });
    if (res.ok) {
      showToast("Post created!");
      setPostTitle("");
      setPostDesc("");
      setPostDate("");
      loadAdminExtras(token);
    } else {
      showToast("Could not create post.");
    }
  };

  const handlePostStatus = async (id: number, status: string) => {
    if (!token) return;
    const res = await fetch(`${apiBase}/posts/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      credentials: "include",
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Post marked ${status}`);
      loadAdminExtras(token);
    }
  };

  const handleIssueCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const res = await fetch(`${apiBase}/admin/certificates`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      credentials: "include",
      body: JSON.stringify({ recipient_name: certName, recipient_email: certEmail, programme_title: certProg }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(`Certificate issued: ${data.code}`);
      setCertName("");
      setCertEmail("");
      loadAdminExtras(token);
    } else {
      showToast(data.detail ?? "Could not issue certificate.");
    }
  };

  const handleDownloadCsv = async () => {
    if (!token) return;
    const res = await fetch(`${apiBase}/fdp/registrations.csv`, {
      headers: { Authorization: `Bearer ${token}` },
      credentials: "include",
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fdp_registrations.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const advanceStatus = (id: string) => {
    const order: ApprovalStatus[] = ["Draft", "Submitted", "Approved", "Published"];
    setQueue((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const idx = order.indexOf(item.status);
        const next = order[Math.min(idx + 1, order.length - 1)];
        return { ...item, status: next };
      })
    );
  };

  return (
    <div className="w-full space-y-10 px-4 py-8 sm:px-8 lg:px-10">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Governance & FDP Administration
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Admin & Approval Queue</h1>
      </div>

      {/* FDP Registrations Table */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">FDP Registrations</h2>
          <button
            type="button"
            disabled={!token || registrations.length === 0}
            onClick={handleDownloadCsv}
            className="rounded px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
            style={{
              backgroundColor: "var(--accent-copper)",
              color: "var(--accent-copper-fg)",
            }}
          >
            Download CSV
          </button>
        </div>

        {authError ? (
          <div
            className="rounded-lg border p-4 text-sm"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <p>{authError}</p>
            <Link
              href="/login"
              className="mt-2 inline-block text-xs font-semibold underline"
              style={{ color: "var(--accent-plum)" }}
            >
              Go to Sign In →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border" style={{ borderColor: "var(--border-subtle)" }}>
            <table className="w-full text-left text-xs">
              <thead style={{ backgroundColor: "var(--bg-surface)" }}>
                <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
                  <th className="px-3 py-2.5 font-semibold">Name</th>
                  <th className="px-3 py-2.5 font-semibold">Email</th>
                  <th className="px-3 py-2.5 font-semibold">Designation</th>
                  <th className="px-3 py-2.5 font-semibold">Department</th>
                  <th className="px-3 py-2.5 font-semibold">Institution</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody style={{ backgroundColor: "var(--bg-elevated)" }}>
                {registrations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-4 text-center" style={{ color: "var(--text-muted)" }}>
                      No FDP registrations recorded yet.
                    </td>
                  </tr>
                ) : (
                  registrations.map((r) => (
                    <tr key={r.id} className="border-b last:border-b-0" style={{ borderColor: "var(--border-subtle)" }}>
                      <td className="px-3 py-2.5 font-medium">{r.name}</td>
                      <td className="px-3 py-2.5 font-code">{r.email}</td>
                      <td className="px-3 py-2.5">{r.designation}</td>
                      <td className="px-3 py-2.5">{r.department}</td>
                      <td className="px-3 py-2.5">{r.institution}</td>
                      <td className="px-3 py-2.5 font-code">{r.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Participation Reports */}
      {reports && (
        <section className="grid gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {[
            { label: "FDP Regs", val: reports.fdp_registrations },
            { label: "Workshops", val: reports.workshop_signups },
            { label: "Attended", val: reports.workshop_attended },
            { label: "Hack Teams", val: reports.hackathon_teams },
            { label: "Chapter Apps", val: reports.chapter_applications },
            { label: "Certificates", val: reports.certificates_issued },
            { label: "Published", val: reports.published_posts },
            { label: "Pending", val: reports.pending_posts },
          ].map((m) => (
            <div
              key={m.label}
              className="nexus-card rounded-lg border p-3 text-center"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
            >
              <div className="font-code text-xl font-bold" style={{ color: "var(--accent-helium)" }}>
                {m.val}
              </div>
              <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>{m.label}</div>
            </div>
          ))}
        </section>
      )}

      {/* Central Posting System & Certificate Issuer */}
      {!authError && (
        <section className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreatePost}
            className="nexus-card space-y-3 rounded-lg border p-5 lg:col-span-7"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <h2 className="text-lg font-semibold">Central Posting System (New Post)</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={postType}
                onChange={(e) => setPostType(e.target.value)}
                className="rounded border px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
              >
                <option value="news">News & Announcement</option>
                <option value="industry">Industry / MoU / Internship</option>
                <option value="event">Event</option>
                <option value="workshop">Workshop</option>
                <option value="hackathon">Hackathon</option>
                <option value="research">Research</option>
                <option value="library">Library Item</option>
              </select>
              <input
                value={postDate}
                onChange={(e) => setPostDate(e.target.value)}
                placeholder="Date / Tag (optional)"
                className="rounded border px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
              />
            </div>
            <input
              required
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="Post Title"
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            />
            <textarea
              required
              rows={2}
              value={postDesc}
              onChange={(e) => setPostDesc(e.target.value)}
              placeholder="Description..."
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            />
            <button
              type="submit"
              className="nexus-btn rounded-md px-4 py-2 text-xs font-semibold"
              style={{ backgroundColor: "var(--accent-copper)", color: "var(--accent-copper-fg)" }}
            >
              Publish Post
            </button>

            {posts.length > 0 && (
              <div className="space-y-2 border-t pt-3" style={{ borderColor: "var(--border-subtle)" }}>
                {posts.slice(0, 6).map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span>
                      <strong className="font-code">[{p.post_type}]</strong> {p.title} ·{" "}
                      <span style={{ color: "var(--accent-brass)" }}>{p.status}</span>
                    </span>
                    <div className="flex gap-1.5">
                      {p.status !== "Published" && (
                        <button
                          type="button"
                          onClick={() => handlePostStatus(p.id, "Published")}
                          className="rounded border px-2 py-0.5 text-[11px]"
                          style={{ borderColor: "var(--accent-helium)", color: "var(--accent-helium)" }}
                        >
                          Approve
                        </button>
                      )}
                      {p.status !== "Archived" && (
                        <button
                          type="button"
                          onClick={() => handlePostStatus(p.id, "Archived")}
                          className="rounded border px-2 py-0.5 text-[11px]"
                          style={{ borderColor: "var(--border-subtle)" }}
                        >
                          Archive
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </form>

          <form
            onSubmit={handleIssueCert}
            className="nexus-card space-y-3 rounded-lg border p-5 lg:col-span-5"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
          >
            <h2 className="text-lg font-semibold">Issue Verified Certificate</h2>
            <input
              required
              value={certName}
              onChange={(e) => setCertName(e.target.value)}
              placeholder="Recipient Full Name"
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            />
            <input
              required
              type="email"
              value={certEmail}
              onChange={(e) => setCertEmail(e.target.value)}
              placeholder="Recipient Email"
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            />
            <input
              required
              value={certProg}
              onChange={(e) => setCertProg(e.target.value)}
              placeholder="Programme Title"
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            />
            <button
              type="submit"
              className="nexus-btn w-full rounded-md px-4 py-2 text-xs font-semibold"
              style={{ backgroundColor: "var(--accent-brass)", color: "#12302F" }}
            >
              Generate Certificate Code
            </button>
            <Link
              href="/verify"
              className="block text-center text-xs font-semibold underline"
              style={{ color: "var(--accent-helium)" }}
            >
              Open Public Certificate Verification →
            </Link>
          </form>
        </section>
      )}

      {/* Content Approval Queue */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Content Approval Queue (Prototype)</h2>
        <div className="overflow-x-auto rounded-lg border" style={{ borderColor: "var(--border-subtle)" }}>
          <table className="w-full text-left text-sm">
            <thead style={{ backgroundColor: "var(--bg-surface)" }}>
              <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
                <th className="px-4 py-3 font-semibold">Title</th>
                <th className="px-4 py-3 font-semibold">Author</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody style={{ backgroundColor: "var(--bg-elevated)" }}>
              {queue.map((item) => (
                <tr key={item.id} className="border-b last:border-b-0" style={{ borderColor: "var(--border-subtle)" }}>
                  <td className="px-4 py-3 font-medium">{item.title}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>
                    {item.author} ({item.role})
                  </td>
                  <td className="px-4 py-3 font-code text-xs">{item.status}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={item.status === "Published"}
                      onClick={() => advanceStatus(item.id)}
                      className="rounded px-3 py-1 text-xs font-semibold disabled:opacity-40"
                      style={{
                        backgroundColor: "var(--accent-copper)",
                        color: "var(--accent-copper-fg)",
                      }}
                    >
                      {item.status === "Published" ? "Live" : "Advance Stage"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
