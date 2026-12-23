"use client";

import { useEffect, useState } from "react";
import { LearningMapSection } from "@/components/LearningMapSection";
import { TornPaperDivider } from "@/components/TornPaperDivider";
import { showToast } from "@/components/ToastHost";
import { PROPOSED_COURSES } from "@/lib/data/curriculum";

export default function CoursesPage() {
  const [enrolledCodes, setEnrolledCodes] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nexus_enrolled_courses");
      if (saved) setEnrolledCodes(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const toggleEnroll = (code: string, title: string) => {
    setEnrolledCodes((prev) => {
      const exists = prev.includes(code);
      const next = exists ? prev.filter((c) => c !== code) : [...prev, code];
      localStorage.setItem("nexus_enrolled_courses", JSON.stringify(next));
      showToast(exists ? `Unenrolled from ${code}` : `Enrolled in ${code}: ${title} — Learning Map unlocked!`);
      return next;
    });
  };

  return (
    <div className="w-full space-y-0">
      {/* Halftone Spider-Verse Header */}
      <section
        className="halftone-bg px-4 py-10 text-white sm:px-8 lg:px-10"
        style={{ background: "linear-gradient(135deg, #0b0f1e 0%, #3b0764 100%)" }}
      >
        <p className="font-code text-xs font-bold uppercase tracking-widest text-amber-300">
          Proposed Academic Track · Enroll to Unlock Learning Map
        </p>
        <h1 className="mt-1 text-4xl text-white sm:text-5xl">
          Courses &amp; <span style={{ color: "#facc15" }}>Learning Map</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-200">
          Enroll in any of the nine proposed quantum courses below to unlock the interactive
          6-Stage Learning Map and AI Margin Assistant.
        </p>
      </section>
      <TornPaperDivider fill="var(--bg-frost)" className="-mt-5 sm:-mt-7" />

      <div className="w-full space-y-10 px-4 py-8 sm:px-8 lg:px-10">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PROPOSED_COURSES.map((course) => {
            const isEnrolled = enrolledCodes.includes(course.code);
            return (
              <article
                key={course.code}
                className="nexus-card flex flex-col justify-between rounded-lg border p-5"
                style={{
                  borderColor: isEnrolled ? "var(--accent-helium)" : "var(--border-subtle)",
                  backgroundColor: "var(--bg-surface)",
                }}
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-code">
                    <span style={{ color: "var(--accent-helium)" }}>{course.code}</span>
                    <span style={{ color: "var(--accent-brass)" }}>{course.credits} Credits</span>
                  </div>
                  <h2 className="mt-2 text-xl">{course.title}</h2>
                  <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
                    {course.summary}
                  </p>
                </div>

                <div
                  className="mt-4 flex items-center justify-between border-t pt-3"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <span className="text-xs font-medium" style={{ color: "var(--accent-plum)" }}>
                    {course.certificate}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleEnroll(course.code, course.title)}
                    className="comic-btn rounded px-3.5 py-1.5 text-xs"
                    style={{
                      backgroundColor: isEnrolled ? "#22d3ee" : "#facc15",
                      color: "#09090b",
                    }}
                  >
                    {isEnrolled ? "Enrolled ✓" : "Enrol Now →"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Learning Map unlocked after enrolling in at least 1 course */}
        {enrolledCodes.length > 0 ? (
          <LearningMapSection enrolledCodes={enrolledCodes} />
        ) : (
          <div
            className="nexus-card rounded-xl border p-6 text-center"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          >
            <p className="font-code text-xs font-bold uppercase" style={{ color: "var(--accent-brass)" }}>
              LOCKED UNTIL ENROLLMENT
            </p>
            <h2 className="mt-1 text-2xl">Enroll in Any Course Above to Unlock the Learning Map</h2>
            <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
              Once you click <strong>Enrol Now</strong> on a course, your 6-Stage Learning Map and AI
              Margin Assistant will appear right here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
