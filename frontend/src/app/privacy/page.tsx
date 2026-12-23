"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { showToast } from "@/components/ToastHost";

export default function PrivacyPage() {
  const router = useRouter();
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
  const [confirming, setConfirming] = useState(false);

  const handleDeleteAccount = async () => {
    const token = localStorage.getItem("nexus_token") ?? "";
    const res = await fetch(`${apiBase}/auth/me`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
      credentials: "include",
    });
    if (res.ok) {
      localStorage.removeItem("nexus_token");
      localStorage.removeItem("nexus_user");
      window.dispatchEvent(new CustomEvent("nexus:auth-changed"));
      showToast("Your account and personal registration data have been deleted.");
      router.replace("/login");
    } else {
      showToast("Sign in first to delete your account.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Data Protection & DPDP Act Notice
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Privacy & Data Governance</h1>
      </div>

      <div
        className="nexus-card space-y-4 rounded-lg border p-6 text-sm leading-relaxed"
        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
      >
        <section>
          <h2 className="text-base font-semibold">1. What Data We Collect</h2>
          <p className="mt-1" style={{ color: "var(--text-muted)" }}>
            We collect only the minimum information required for academic participation: your name,
            email, role, and (for FDP/workshop/chapter forms) department, designation, institution,
            and phone number with explicit consent.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold">2. How It Is Used</h2>
          <p className="mt-1" style={{ color: "var(--text-muted)" }}>
            Data is used solely for programme coordination, attendance tracking, certificate
            verification, and saved quantum circuits. It is never sold or shared with third-party
            advertisers.
          </p>
        </section>

        <section className="border-t pt-4" style={{ borderColor: "var(--border-subtle)" }}>
          <h2 className="text-base font-semibold">3. Right to Deletion (DPDP Act)</h2>
          <p className="mt-1" style={{ color: "var(--text-muted)" }}>
            You can permanently delete your account and associated FDP, workshop, and chapter
            application records at any time.
          </p>

          {!confirming ? (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="mt-3 rounded-md border border-red-400/60 px-4 py-2 text-xs font-semibold text-red-400"
            >
              Delete My Account & Personal Data
            </button>
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="rounded-md bg-red-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Confirm Permanent Deletion
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-md border px-3 py-2 text-xs"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                Cancel
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
