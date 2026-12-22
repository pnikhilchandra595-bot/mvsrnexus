"use client";

import { useState } from "react";
import { PROPOSED_COURSES } from "@/lib/data/curriculum";

export default function CoursesPage() {
  const [enrolled, setEnrolled] = useState<Record<string, boolean>>({});

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <p
          className="font-code text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--accent-helium)" }}
        >
          Proposed Academic Track
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Courses & Certifications</h1>
        <p className="mt-2 max-w-2xl text-sm" style={{ color: "var(--text-muted)" }}>
          Nine proposed courses spanning quantum linear algebra, algorithms, error correction,
          post-quantum cryptography, and hardware systems—each awarding a verifiable completion
          certificate.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {PROPOSED_COURSES.map((course) => {
          const isEnrolled = !!enrolled[course.code];
          return (
            <article
              key={course.code}
              className="flex flex-col justify-between rounded-lg border p-5"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              <div>
                <div className="flex items-center justify-between text-xs font-code">
                  <span style={{ color: "var(--accent-helium)" }}>{course.code}</span>
                  <span style={{ color: "var(--text-muted)" }}>{course.credits} Credits</span>
                </div>
                <h2 className="mt-2 text-lg font-semibold">{course.title}</h2>
                <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
                  {course.summary}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t pt-3" style={{ borderColor: "var(--border-subtle)" }}>
                <span className="text-xs font-medium" style={{ color: "var(--accent-plum)" }}>
                  {course.certificate}
                </span>
                <button
                  type="button"
                  onClick={() => setEnrolled((e) => ({ ...e, [course.code]: !isEnrolled }))}
                  className="rounded px-3 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: isEnrolled ? "var(--bg-elevated)" : "var(--accent-copper)",
                    color: isEnrolled ? "var(--text-teal)" : "var(--accent-copper-fg)",
                    border: isEnrolled ? "1px solid var(--border-strong)" : "none",
                  }}
                >
                  {isEnrolled ? "Enrolled ✓" : "Enrol"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
