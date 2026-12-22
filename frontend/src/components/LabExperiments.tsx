"use client";

import { useState } from "react";
import { LAB_EXPERIMENTS } from "@/lib/data/curriculum";

interface LabExperimentsProps {
  onLoadPreset: (preset: string) => void;
}

export function LabExperiments({ onLoadPreset }: LabExperimentsProps) {
  const [selectedId, setSelectedId] = useState(LAB_EXPERIMENTS[0].id);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);

  const active =
    LAB_EXPERIMENTS.find((e) => e.id === selectedId) ?? LAB_EXPERIMENTS[0];

  return (
    <section
      aria-labelledby="experiments-heading"
      className="space-y-4 rounded-lg border p-5"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-surface)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="experiments-heading" className="text-xl font-semibold">
            Structured Lab Experiments (Single Qubit → Error Correction)
          </h2>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Each experiment includes aim, theory, simulation preset, expected output, worksheet,
            viva questions, and self-assessment.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onLoadPreset(active.preset)}
          className="rounded px-3.5 py-2 text-xs font-semibold"
          style={{
            backgroundColor: "var(--accent-copper)",
            color: "var(--accent-copper-fg)",
          }}
        >
          Load {active.number} in Circuit Studio ↑
        </button>
      </div>

      {/* Experiment Selector */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Lab experiments">
        {LAB_EXPERIMENTS.map((exp) => {
          const isSelected = exp.id === active.id;
          return (
            <button
              key={exp.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setSelectedId(exp.id);
                setQuizAnswer(null);
              }}
              className="rounded border px-3 py-1.5 text-xs font-semibold"
              style={{
                borderColor: isSelected ? "var(--accent-copper)" : "var(--border-strong)",
                backgroundColor: isSelected ? "var(--bg-elevated)" : "var(--bg-frost)",
              }}
            >
              <span className="font-code mr-1.5" style={{ color: "var(--accent-helium)" }}>
                {exp.number}
              </span>
              {exp.title}
            </button>
          );
        })}
      </div>

      {/* Experiment Details */}
      <div className="grid gap-5 lg:grid-cols-12" role="tabpanel">
        <div
          className="space-y-3 rounded border p-4 lg:col-span-7"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
        >
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
              Aim
            </h3>
            <p className="mt-1 text-sm">{active.aim}</p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
              Theory
            </h3>
            <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
              {active.theory}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
              Expected Output
            </h3>
            <p className="mt-1 font-code text-xs">{active.expectedOutput}</p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
              Worksheet Checklist
            </h3>
            <ul className="mt-1.5 space-y-1.5 text-sm">
              {active.worksheet.map((step, i) => {
                const key = `${active.id}-${i}`;
                return (
                  <li key={key} className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={!!checkedSteps[key]}
                      onChange={() =>
                        setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }))
                      }
                      className="mt-1 h-4 w-4 accent-[#A34E27]"
                    />
                    <span>{step}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div
          className="space-y-4 rounded border p-4 lg:col-span-5"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
        >
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-helium)" }}>
              Viva Questions
            </h3>
            <ol className="mt-1.5 list-decimal space-y-1.5 pl-4 text-sm">
              {active.vivaQuestions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
          </div>

          <div className="border-t pt-3" style={{ borderColor: "var(--border-subtle)" }}>
            <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-plum)" }}>
              Quick Assessment
            </h3>
            <p className="mt-1 text-sm font-medium">{active.quiz.question}</p>
            <div className="mt-2 space-y-1.5">
              {active.quiz.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setQuizAnswer(idx)}
                  className="block w-full rounded border px-3 py-1.5 text-left text-xs"
                  style={{
                    borderColor:
                      quizAnswer === idx ? "var(--accent-copper)" : "var(--border-subtle)",
                    backgroundColor:
                      quizAnswer === idx ? "var(--bg-surface)" : "transparent",
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
            {quizAnswer !== null && (
              <p
                className="mt-2 text-xs font-semibold"
                style={{
                  color:
                    quizAnswer === active.quiz.correctIndex
                      ? "var(--accent-helium)"
                      : "var(--accent-copper)",
                }}
              >
                {quizAnswer === active.quiz.correctIndex
                  ? "Correct — well done."
                  : "Not quite — review the Theory note and try again."}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
