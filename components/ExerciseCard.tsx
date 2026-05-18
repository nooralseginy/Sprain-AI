"use client";

import { useState } from "react";
import clsx from "clsx";
import type { Exercise } from "@/lib/protocols/types";
import { sources } from "@/lib/protocols/sources";

export default function ExerciseCard({
  exercise,
  done,
  onToggle,
}: {
  exercise: Exercise;
  done: boolean;
  onToggle: (done: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const source = exercise.sourceId ? sources[exercise.sourceId] : undefined;
  const dose = formatDose(exercise);
  return (
    <div
      className={clsx(
        "rounded-2xl border bg-white p-4 shadow-soft transition",
        done ? "border-mint-400/60 bg-mint-50/60" : "border-ink/5",
      )}
    >
      <div className="flex items-start gap-3">
        <button
          aria-label={done ? "Mark not done" : "Mark done"}
          onClick={() => onToggle(!done)}
          className={clsx(
            "mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border-2 transition",
            done
              ? "border-mint-500 bg-mint-500 text-white"
              : "border-ink/20 text-transparent hover:border-mint-500",
          )}
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            className="h-3.5 w-3.5"
          >
            <path d="m4 11 4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="min-w-0 flex-1">
          <button
            onClick={() => setExpanded(!expanded)}
            className="block text-left"
          >
            <div className="font-medium">{exercise.name}</div>
            <div className="mt-0.5 text-sm text-ink/60">{dose}</div>
          </button>
          {expanded ? (
            <div className="mt-3 space-y-2 text-sm text-ink/80">
              <p>{exercise.instructions}</p>
              {exercise.cue ? (
                <p className="rounded-lg bg-amber-400/10 px-3 py-2 text-ink/80">
                  <span className="font-medium text-amber-500">Cue · </span>
                  {exercise.cue}
                </p>
              ) : null}
              {source ? (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-ink/50 underline-offset-2 hover:underline"
                >
                  Source: {source.authors} ({source.year})
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          aria-label={expanded ? "Collapse" : "Expand"}
          className="rounded-full p-1.5 text-ink/40 hover:bg-ink/5 hover:text-ink/70"
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={clsx(
              "h-4 w-4 transition-transform",
              expanded ? "rotate-180" : "",
            )}
          >
            <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function formatDose(e: Exercise): string {
  const bits: string[] = [];
  if (e.sets && e.reps) bits.push(`${e.sets} × ${e.reps}`);
  else if (e.sets) bits.push(`${e.sets} sets`);
  if (e.holdSeconds) bits.push(`${e.holdSeconds}s hold`);
  if (e.frequencyPerDay) bits.push(`${e.frequencyPerDay}×/day`);
  return bits.join(" · ") || "as tolerated";
}
