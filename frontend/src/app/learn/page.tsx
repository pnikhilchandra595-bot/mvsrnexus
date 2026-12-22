"use client";

import { useState } from "react";
import Link from "next/link";
import { LEARNING_STAGES } from "@/lib/data/curriculum";

export default function LearnPage() {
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
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <p className="font-code text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
          Curriculum & Margin Notes
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Learning Map</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Six connected stages from single-qubit superposition to variational algorithms.
        </p>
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
              className="rounded-lg border p-3 text-left transition-colors"
              style={{
                borderColor: active ? "var(--accent-copper)" : "var(--border-subtle)",
                backgroundColor: active ? "var(--bg-elevated)" : "var(--bg-surface)",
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
          className="space-y-4 rounded-lg border p-6 lg:col-span-8"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
        >
          <span className="font-code text-xs font-semibold" style={{ color: "var(--accent-helium)" }}>
            Stage {activeStage.stage} Lesson
          </span>
          <h2 className="text-2xl font-semibold">{activeStage.title}</h2>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {activeStage.summary}
          </p>

          <div>
            <h3 className="text-sm font-semibold">Core Topics</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {activeStage.topics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>

          <div className="pt-2">
            <Link
              href={`/lab?preset=${activeStage.presetCircuit}`}
              className="inline-block rounded px-4 py-2 text-sm font-semibold no-underline"
              style={{
                backgroundColor: "var(--accent-copper)",
                color: "var(--accent-copper-fg)",
              }}
            >
              Launch {activeStage.presetCircuit} experiment in Lab →
            </Link>
          </div>
        </article>

        <aside
          className="space-y-3 rounded-lg border p-5 lg:col-span-4"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
        >
          <h3 className="text-base font-semibold">Margin Assistant</h3>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Ask about this lesson. Answers cite approved curriculum notes only.
          </p>
          <form onSubmit={handleAskMargin} className="space-y-2">
            <textarea
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`Ask about ${activeStage.title}...`}
              className="w-full rounded border p-2 text-sm"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--bg-frost)",
              }}
            />
            <button
              type="submit"
              className="rounded px-3 py-1.5 text-xs font-semibold"
              style={{
                backgroundColor: "var(--accent-plum)",
                color: "#fff",
              }}
            >
              Ask with citations
            </button>
          </form>

          {answer && (
            <div
              className="rounded border p-3 text-xs space-y-1.5"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
            >
              <p>{answer.text}</p>
              <p className="font-code text-[11px]" style={{ color: "var(--accent-helium)" }}>
                Source: {answer.source}
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
