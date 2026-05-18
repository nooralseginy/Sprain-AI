"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ExerciseCard from "@/components/ExerciseCard";
import PhaseHeader from "@/components/PhaseHeader";
import { getProtocol, getPhaseByIndex, getPhaseByWeek } from "@/lib/protocols";
import {
  getProfile,
  getPhaseOverride,
  isExerciseDone,
  setExerciseDone,
} from "@/lib/storage";
import { todayISO, weeksSince } from "@/lib/date";

export default function TodayPage() {
  const router = useRouter();
  const [tick, setTick] = useState(0);
  const [today] = useState(todayISO());

  const state = useMemo(() => {
    if (typeof window === "undefined") return null;
    const profile = getProfile();
    if (!profile) return null;
    const protocol = getProtocol(profile.injuryType);
    const week = weeksSince(profile.injuryDate);
    const override = getPhaseOverride();
    const phase = override
      ? getPhaseByIndex(protocol, override.phaseIndex)
      : getPhaseByWeek(protocol, week);
    return { profile, protocol, week, phase };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!getProfile()) router.replace("/onboarding");
  }, [router]);

  if (!state) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-ink/40">
        Loading…
      </div>
    );
  }

  const { protocol, phase, week } = state;
  const completed = phase.exercises.filter((e) =>
    isExerciseDone(today, e.id),
  ).length;

  return (
    <div className="space-y-5">
      <header>
        <Link
          href="/"
          className="text-xs uppercase tracking-wider text-ink/50 hover:text-ink"
        >
          ← Home
        </Link>
        <h1 className="mt-1 text-2xl font-semibold">Today's plan</h1>
        <p className="text-sm text-ink/60">
          {completed}/{phase.exercises.length} done · keep going.
        </p>
      </header>

      <PhaseHeader protocol={protocol} phase={phase} week={week} />

      {phase.warnings.length > 0 ? (
        <section className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm">
          <div className="text-xs uppercase tracking-wider text-amber-500">
            For this phase
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-ink/80">
            {phase.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="space-y-3">
        {phase.exercises.map((ex) => (
          <ExerciseCard
            key={ex.id}
            exercise={ex}
            done={isExerciseDone(today, ex.id)}
            onToggle={(done) => {
              setExerciseDone(today, ex.id, done);
              setTick((t) => t + 1);
            }}
          />
        ))}
      </section>

      <Link
        href="/test"
        className="block rounded-2xl bg-ink p-4 text-center text-bone shadow-soft"
      >
        Check progress with a self-test →
      </Link>
    </div>
  );
}
