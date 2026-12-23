"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LearningMapSection } from "@/components/LearningMapSection";

export default function LearnPage() {
  const [enrolledCodes, setEnrolledCodes] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nexus_enrolled_courses");
      if (saved) setEnrolledCodes(JSON.parse(saved));
    } catch {
      // ignore
    }
    setChecked(true);
  }, []);

  if (!checked) return null;

  return (
    <div className="w-full space-y-8 px-4 py-8 sm:px-8 lg:px-10">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Curriculum &amp; Margin Notes
        </p>
        <h1 className="mt-1 text-3xl sm:text-4xl">Learning Map</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Combined with Courses — enroll in a course to unlock all six quantum stages.
        </p>
      </div>

      {enrolledCodes.length > 0 ? (
        <LearningMapSection enrolledCodes={enrolledCodes} />
      ) : (
        <div
          className="nexus-card space-y-4 rounded-xl border p-8 text-center"
          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
        >
          <p className="font-code text-xs font-bold uppercase" style={{ color: "var(--accent-brass)" }}>
            ENROLLMENT REQUIRED
          </p>
          <h2 className="text-2xl sm:text-3xl">Enroll in a Course to View the Learning Map</h2>
          <p className="mx-auto max-w-xl text-sm" style={{ color: "var(--text-muted)" }}>
            The 6-Stage Learning Map and AI Margin Assistant are unlocked as soon as you enroll in
            any of the 9 proposed quantum courses.
          </p>
          <Link
            href="/courses"
            className="comic-btn inline-block rounded px-6 py-2.5 text-sm no-underline"
            style={{ backgroundColor: "#facc15", color: "#09090b" }}
          >
            Browse &amp; Enrol in Courses →
          </Link>
        </div>
      )}
    </div>
  );
}
