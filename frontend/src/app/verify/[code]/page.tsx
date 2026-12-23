"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

interface CertResult {
  valid: boolean;
  code: string;
  recipient_name: string;
  programme_title: string;
  issued_at: string;
}

export default function VerifyCodePage() {
  const params = useParams<{ code: string }>();
  const code = params?.code ?? "";
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
  const [cert, setCert] = useState<CertResult | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!code) return;
    fetch(`${apiBase}/certificates/${encodeURIComponent(code)}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setCert(data))
      .catch(() => setError(true));
  }, [apiBase, code]);

  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <div
        className="nexus-card rounded-lg border p-6 text-center"
        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
      >
        {cert ? (
          <div className="space-y-3">
            <CheckCircle2 className="mx-auto h-11 w-11" style={{ color: "var(--accent-helium)" }} />
            <h1 className="text-2xl font-semibold">Verified Certificate</h1>
            <p className="font-code text-sm font-bold" style={{ color: "var(--accent-brass)" }}>
              {cert.code}
            </p>
            <div className="rounded border p-4 text-left text-sm" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}>
              <p><strong>Recipient:</strong> {cert.recipient_name}</p>
              <p className="mt-1"><strong>Programme:</strong> {cert.programme_title}</p>
              <p className="mt-1"><strong>Issued:</strong> {new Date(cert.issued_at).toLocaleDateString()}</p>
            </div>
          </div>
        ) : error ? (
          <div className="space-y-3">
            <XCircle className="mx-auto h-11 w-11 text-red-400" />
            <h1 className="text-2xl font-semibold">Certificate Not Found</h1>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              No verified certificate matches <code className="font-code">{code}</code>.
            </p>
          </div>
        ) : (
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Verifying {code}...</p>
        )}

        <Link
          href="/verify"
          className="mt-6 inline-block text-xs font-semibold underline"
          style={{ color: "var(--accent-helium)" }}
        >
          Verify another code
        </Link>
      </div>
    </div>
  );
}
