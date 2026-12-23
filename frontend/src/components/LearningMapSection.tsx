"use client";

import Link from "next/link";
import { useState } from "react";
import { LEARNING_STAGES } from "@/lib/data/curriculum";

export function LearningMapSection({ enrolledCodes }: { enrolledCodes: string[] }) {
  const [selectedStageId, setSelectedStageId] = useState(LEARNING_STAGES[0].id);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<{ text: string; source: string } | null>(null);

  const activeStage =
    LEARNING_STAGES.find((s) => s.id === selectedStageId) ?? LEARNING_STAGES[0];

  const handleAskMargin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
      const res = await fetch(`${apiBase}/assistant/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (res.ok) {
        const data = await res.json();
        const citeText =
          data.citations?.length > 0
            ? data.citations.map((c: { title: string }) => c.title).join(", ")
            : "No published backend source matched";
        setAnswer({ text: data.answer, source: citeText });
        return;
      }
    } catch {
      // Fallback to local curriculum note when backend isn't running
    }
    setAnswer({
      text: `In "${activeStage.title}", ${activeStage.summary} Try opening the "${activeStage.presetCircuit}" preset in the Circuit Studio and scrubbing through each gate step to observe how the amplitudes evolve.`,
      source: `Cited from Stage ${activeStage.stage}: ${activeStage.title} (${activeStage.topics.join(", ")})`,
    });
  };

  return (
    <section className="tab-panel-enter space-y-6 rounded-xl border-2 border-black p-6 shadow-[6px_6px_0_#facc15]" style={{ backgroundColor: "var(--bg-surface)" }}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--border-subtle)" }}>
        <div>
          <span className="font-code text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent-helium)" }}>
            UNLOCKED CURRICULUM · {enrolledCodes.join(", ")}
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl">6-Stage Learning Map &amp; Margin Assistant</h2>
        </div>
        <Link
          href={`/lab?preset=${activeStage.presetCircuit}`}
          className="comic-btn rounded px-4 py-2 text-xs no-underline"
          style={{ backgroundColor: "#facc15", color: "#09090b" }}
        >
          Launch Stage {activeStage.stage} Lab →
        </Link>
      </div>

      {/* Connected 6-stage progress rail */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {LEARNING_STAGES.map((stage) => {
          const active = stage.id === activeStage.id;
          return (
            <button
              key={stage.id}
              id={stage.id}
              type="button"
              onClick={() => {
                setSelectedStageId(stage.id);
                setAnswer(null);
              }}
              className="nexus-card rounded-lg border p-3 text-left"
              style={{
                borderColor: active ? "var(--accent-helium)" : "var(--border-subtle)",
                backgroundColor: active ? "var(--bg-elevated)" : "var(--bg-frost)",
              }}
            >
              <div className="flex items-center justify-between text-xs font-code">
                <span style={{ color: "var(--accent-helium)" }}>Stage {stage.stage}</span>
                <span>{stage.progressPercent}%</span>
              </div>
              <p className="mt-1 text-sm font-semibold">{stage.title}</p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded bg-black/10 dark:bg-white/10">
                <div
                  className="h-full"
                  style={{
                    width: `${stage.progressPercent}%`,
                    backgroundColor: "var(--accent-copper)",
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Lesson + Margin Assistant */}
      <div className="grid gap-6 lg:grid-cols-12">
        <article
          className="nexus-card space-y-4 rounded-lg border p-6 lg:col-span-7"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
        >
          <span className="font-code text-xs font-semibold" style={{ color: "var(--accent-helium)" }}>
            Stage {activeStage.stage} Lesson
          </span>
          <h3 className="comic-heading text-2xl">{activeStage.title}</h3>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {activeStage.summary}
          </p>

          <div>
            <h4 className="text-sm font-semibold">Core Topics</h4>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {activeStage.topics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </article>

        <aside
          className="nexus-card space-y-3 rounded-lg border p-5 lg:col-span-5"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
        >
          <span className="font-code text-xs font-bold uppercase" style={{ color: "var(--accent-brass)" }}>
            AI Margin Assistant
          </span>
          <h3 className="comic-heading text-xl">Ask About This Stage</h3>
          <form onSubmit={handleAskMargin} className="space-y-2.5">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. How does a Bell state work?"
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            />
            <button
              type="submit"
              className="comic-btn w-full rounded px-4 py-2 text-xs"
              style={{ backgroundColor: "#7c3aed", color: "#ffffff" }}
            >
              Ask Assistant →
            </button>
          </form>

          {answer && (
            <div className="rounded border p-3 text-xs leading-relaxed" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}>
              <p>{answer.text}</p>
              <p className="mt-2 font-code text-[11px]" style={{ color: "var(--accent-helium)" }}>
                Source: {answer.source}
              </p>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
