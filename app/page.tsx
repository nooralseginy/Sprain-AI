"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import RecoveryRing from "@/components/RecoveryRing";
import PhaseHeader from "@/components/PhaseHeader";
import RedFlagsBanner from "@/components/RedFlagsBanner";
import PhotoThumb from "@/components/PhotoThumb";
import { getProtocol, getPhaseByIndex, getPhaseByWeek } from "@/lib/protocols";
import {
  getProfile,
  getDailyLogs,
  getTestResults,
  getExerciseLogs,
  getPhaseOverride,
} from "@/lib/storage";
import { computeScore, computeStreak } from "@/lib/score";
import { weeksSince, daysSince } from "@/lib/date";

export default function HomePage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [snapshot, setSnapshot] = useState<ReturnType<
    typeof buildSnapshot
  > | null>(null);

  useEffect(() => {
    const profile = getProfile();
    if (!profile) {
      router.replace("/onboarding");
      return;
    }
    setSnapshot(buildSnapshot());
    setReady(true);
  }, [router]);

  if (!ready || !snapshot) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-ink/40">
        Loading…
      </div>
    );
  }

  const {
    profile,
    protocol,
    phase,
    week,
    days,
    score,
    streak,
    latestPhotoId,
  } = snapshot;

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-ink/50">
            Sprain.AI
          </div>
          <h1 className="text-2xl font-semibold">
            Day {days} · Week {week}
          </h1>
        </div>
        <Link
          href="/settings"
          className="rounded-full p-2 text-ink/50 hover:bg-ink/5"
          aria-label="Settings"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .4 1.9l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-1.9-.4 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.4l-.1.1a2 2 0 1 1-2.9-2.9l.1-.1a1.7 1.7 0 0 0 .4-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.4-1.9l-.1-.1a2 2 0 1 1 2.9-2.9l.1.1a1.7 1.7 0 0 0 1.9.4H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.4l.1-.1a2 2 0 1 1 2.9 2.9l-.1.1a1.7 1.7 0 0 0-.4 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
          </svg>
        </Link>
      </header>

      <section className="flex items-center gap-5 rounded-2xl bg-white p-5 shadow-soft">
        <RecoveryRing
          value={score.overall}
          sub={injurySideLabel(profile.injuredSide)}
        />
        <div className="space-y-2 text-sm">
          <Line label="Pain" value={score.pain} />
          <Line label="Swelling" value={score.swelling} />
          <Line label="Function" value={score.function} />
          <Line label="Self-report" value={score.selfReport} />
          <div className="pt-1 text-xs text-ink/50">
            Streak · <span className="font-medium text-ink/80">{streak}</span>{" "}
            day{streak === 1 ? "" : "s"}
          </div>
        </div>
      </section>

      <PhaseHeader protocol={protocol} phase={phase} week={week} />

      <RedFlagsBanner />

      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/today"
          className="rounded-2xl bg-mint-500 p-5 text-white shadow-soft transition hover:bg-mint-600"
        >
          <div className="text-xs uppercase tracking-wider opacity-80">
            Plan
          </div>
          <div className="mt-1 text-lg font-semibold">Today's exercises</div>
          <div className="mt-1 text-xs opacity-80">
            {phase.exercises.length} items
          </div>
        </Link>
        <Link
          href="/test"
          className="rounded-2xl bg-ink p-5 text-bone shadow-soft"
        >
          <div className="text-xs uppercase tracking-wider opacity-70">
            Self-test
          </div>
          <div className="mt-1 text-lg font-semibold">Measure progress</div>
          <div className="mt-1 text-xs opacity-70">
            {phase.testIds.length} tests for this phase
          </div>
        </Link>
        <Link
          href="/log"
          className="rounded-2xl bg-white p-5 shadow-soft transition hover:bg-ink/5"
        >
          <div className="text-xs uppercase tracking-wider text-ink/50">
            Daily
          </div>
          <div className="mt-1 text-lg font-semibold">Log pain + photo</div>
        </Link>
        <Link
          href="/progress"
          className="rounded-2xl bg-white p-5 shadow-soft transition hover:bg-ink/5"
        >
          <div className="text-xs uppercase tracking-wider text-ink/50">
            Progress
          </div>
          <div className="mt-1 text-lg font-semibold">Charts & photos</div>
        </Link>
      </div>

      {latestPhotoId ? (
        <Link
          href="/progress"
          className="block rounded-2xl bg-white p-4 shadow-soft"
        >
          <div className="mb-2 text-xs uppercase tracking-wider text-ink/50">
            Latest photo
          </div>
          <PhotoThumb id={latestPhotoId} className="h-40 w-full" />
        </Link>
      ) : null}
    </div>
  );
}

function Line({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-ink/60">{label}</span>
      <div className="flex items-center gap-2">
        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-ink/10">
          <div
            className="h-full rounded-full bg-mint-500"
            style={{ width: `${Math.max(2, Math.min(100, value))}%` }}
          />
        </div>
        <span className="w-7 text-right tabular-nums text-ink/80">
          {Math.round(value)}
        </span>
      </div>
    </div>
  );
}

function injurySideLabel(side: "L" | "R"): string {
  return side === "L" ? "Left ankle" : "Right ankle";
}

function buildSnapshot() {
  const profile = getProfile()!;
  const protocol = getProtocol(profile.injuryType);
  const week = weeksSince(profile.injuryDate);
  const days = daysSince(profile.injuryDate);
  const override = getPhaseOverride();
  const phase = override
    ? getPhaseByIndex(protocol, override.phaseIndex)
    : getPhaseByWeek(protocol, week);
  const daily = getDailyLogs();
  const results = getTestResults();
  const exercises = getExerciseLogs().filter((e) => e.done);
  const score = computeScore(daily, results);
  const streak = computeStreak(
    daily,
    exercises.map((e) => e.date),
  );
  const latestPhoto = [...daily].reverse().find((d) => d.photoId);
  return {
    profile,
    protocol,
    phase,
    week,
    days,
    score,
    streak,
    latestPhotoId: latestPhoto?.photoId,
  };
}
