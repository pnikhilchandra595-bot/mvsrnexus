"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";

export default function VerifyIndexPage() {
  const [code, setCode] = useState("");
  const router = useRouter();

  const handleGo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    router.push(`/verify/${encodeURIComponent(code.trim().toUpperCase())}`);
  };

  return (
    <div className="mx-auto max-w-xl space-y-6 px-4 py-14">
      <div
        className="nexus-card rounded-lg border p-6 text-center"
        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
      >
        <ShieldCheck className="mx-auto h-10 w-10" style={{ color: "var(--accent-helium)" }} />
        <h1 className="mt-3 text-2xl font-semibold">Certificate Verification</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Enter a certificate code (for example, <code className="font-code">MVSR-QN-...</code>) to
          verify authenticity.
        </p>
        <form onSubmit={handleGo} className="mt-5 flex gap-2">
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="MVSR-QN-XXXXXXXX"
            className="flex-1 rounded border px-3 py-2 font-code text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
          />
          <button
            type="submit"
            className="nexus-btn rounded-md px-4 py-2 text-sm font-semibold"
            style={{ backgroundColor: "var(--accent-copper)", color: "var(--accent-copper-fg)" }}
          >
            Verify
          </button>
        </form>
      </div>
    </div>
  );
}
