"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getProfile,
  getTestResults,
  getDailyLogs,
  getPhaseOverride,
  setPhaseOverride,
} from "@/lib/storage";
import { getProtocol, getPhaseByWeek, getPhaseByIndex } from "@/lib/protocols";
import { weeksSince, formatDateShort, formatDateLong } from "@/lib/date";
import { tests, evaluatePass } from "@/lib/tests";
import TrendChart from "@/components/TrendChart";
import PhotoThumb from "@/components/PhotoThumb";
import PhotoCompare from "@/components/PhotoCompare";
import PhotoAnalysisCard from "@/components/PhotoAnalysisCard";

export default function ProgressPage() {
  const router = useRouter();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!getProfile()) router.replace("/onboarding");
  }, [router]);

  const data = useMemo(() => {
    if (typeof window === "undefined") return null;
    const profile = getProfile();
    if (!profile) return null;
    const protocol = getProtocol(profile.injuryType);
    const week = weeksSince(profile.injuryDate);
    const override = getPhaseOverride();
    const currentPhase = override
      ? getPhaseByIndex(protocol, override.phaseIndex)
      : getPhaseByWeek(protocol, week);
    const results = getTestResults();
    const daily = getDailyLogs();
    const photoLogs = daily.filter((d) => d.photoId);
    return { profile, protocol, week, currentPhase, results, daily, photoLogs };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  const [compareLeft, setCompareLeft] = useState<string | null>(null);
  const [compareRight, setCompareRight] = useState<string | null>(null);

  if (!data) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-ink/40">
        Loading…
      </div>
    );
  }

  const { protocol, week, currentPhase, results, daily, photoLogs } = data;

  const painData = daily.map((d) => ({
    date: formatDateShort(d.date),
    injured: d.pain,
  }));
  const swellingData = daily.map((d) => ({
    date: formatDateShort(d.date),
    injured: d.swelling,
  }));

  const criteriaStatus = currentPhase.progressionCriteria.map((c) => {
    const t = tests[c.testId];
    const latest = t
      ? [...results].reverse().find((r) => r.testId === c.testId)
      : undefined;
    const met = latest
      ? evaluatePass(t!, latest.injured, latest.uninjured)
      : false;
    return { criterion: c, latest, met };
  });
  const allMet =
    criteriaStatus.length > 0 && criteriaStatus.every((c) => c.met);
  const nextPhaseIdx = Math.min(
    currentPhase.index + 1,
    protocol.phases.length - 1,
  );

  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/"
          className="text-xs uppercase tracking-wider text-ink/50 hover:text-ink"
        >
          ← Home
        </Link>
        <h1 className="mt-1 text-2xl font-semibold">Progress</h1>
        <p className="text-sm text-ink/60">
          Week {week} · {currentPhase.name}
        </p>
      </header>

      {allMet && currentPhase.index < protocol.phases.length - 1 ? (
        <section className="rounded-2xl border border-mint-400 bg-mint-50 p-4">
          <div className="text-xs uppercase tracking-wider text-mint-700">
            Ready to advance
          </div>
          <h2 className="mt-1 text-lg font-semibold">
            You've hit every progression criterion for this phase.
          </h2>
          <p className="mt-1 text-sm text-ink/70">
            Move to <b>{protocol.phases[nextPhaseIdx].name}</b>?
          </p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => {
                setPhaseOverride({
                  phaseIndex: nextPhaseIdx,
                  setAt: new Date().toISOString(),
                });
                setTick((t) => t + 1);
              }}
              className="flex-1 rounded-xl bg-mint-500 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Advance
            </button>
            <button
              onClick={() => setTick((t) => t + 1)}
              className="flex-1 rounded-xl border border-ink/10 px-4 py-2.5 text-sm font-medium"
            >
              Stay for now
            </button>
          </div>
        </section>
      ) : null}

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-sm font-semibold">Advancement checklist</h2>
        {criteriaStatus.length === 0 ? (
          <p className="mt-2 text-sm text-ink/60">
            No formal criteria for this phase — focus on consistency.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {criteriaStatus.map(({ criterion, latest, met }) => (
              <li
                key={criterion.testId + criterion.description}
                className="flex items-start gap-3"
              >
                <span
                  className={
                    "mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full " +
                    (met
                      ? "bg-mint-500 text-white"
                      : "bg-ink/10 text-ink/40")
                  }
                >
                  {met ? "✓" : ""}
                </span>
                <div className="text-sm">
                  <div className="font-medium">{criterion.description}</div>
                  <div className="text-xs text-ink/50">
                    Test: {tests[criterion.testId]?.shortName ?? criterion.testId}
                    {latest ? (
                      <>
                        {" · last: "}
                        <span className="tabular-nums">
                          {formatNum(latest.injured)}
                        </span>{" "}
                        {tests[criterion.testId]?.unit}
                      </>
                    ) : (
                      " · no result yet"
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        {!allMet ? (
          <Link
            href="/test"
            className="mt-4 inline-block text-sm text-mint-700 underline"
          >
            Run a test →
          </Link>
        ) : null}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-sm font-semibold">Pain (0–10)</h2>
        <div className="mt-2">
          <TrendChart data={painData} unit="" target={3} invert />
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-sm font-semibold">Swelling self-rating (0–10)</h2>
        <div className="mt-2">
          <TrendChart data={swellingData} unit="" invert />
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-sm font-semibold">Photos</h2>
        {photoLogs.length === 0 ? (
          <p className="mt-2 text-sm text-ink/60">
            No photos yet —{" "}
            <Link href="/log" className="underline">
              add one in your daily log
            </Link>
            .
          </p>
        ) : (
          <>
            <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
              {photoLogs.map((d) => (
                <button
                  key={d.date}
                  onClick={() => {
                    if (!compareLeft) {
                      setCompareLeft(d.photoId ?? null);
                    } else if (
                      !compareRight &&
                      d.photoId &&
                      d.photoId !== compareLeft
                    ) {
                      setCompareRight(d.photoId);
                    } else {
                      setCompareLeft(d.photoId ?? null);
                      setCompareRight(null);
                    }
                  }}
                  className="flex-shrink-0 text-left"
                >
                  <div className="relative">
                    <PhotoThumb
                      id={d.photoId}
                      className="h-24 w-24 ring-2 ring-transparent hover:ring-mint-400"
                    />
                    {d.aiAnalysis ? (
                      <span
                        className="absolute right-1 top-1 rounded-full bg-mint-500 px-1.5 py-0.5 text-[9px] font-semibold text-white shadow"
                        title="AI analysis available"
                      >
                        AI
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1 text-[10px] text-ink/60">
                    {formatDateShort(d.date)}
                  </div>
                </button>
              ))}
            </div>
            <p className="mt-1 text-[11px] text-ink/40">
              Tap two photos to compare side-by-side.
            </p>
            {compareLeft && compareRight ? (
              <div className="mt-4">
                <PhotoCompare
                  leftId={compareLeft}
                  rightId={compareRight}
                  leftLabel={dateOf(photoLogs, compareLeft)}
                  rightLabel={dateOf(photoLogs, compareRight)}
                />
                <button
                  onClick={() => {
                    setCompareLeft(null);
                    setCompareRight(null);
                  }}
                  className="mt-2 text-xs text-ink/50 underline"
                >
                  Clear comparison
                </button>
              </div>
            ) : null}
            {compareLeft && !compareRight
              ? (() => {
                  const log = photoLogs.find((l) => l.photoId === compareLeft);
                  if (!log?.aiAnalysis) return null;
                  return (
                    <div className="mt-4">
                      <div className="mb-2 text-xs text-ink/60">
                        AI analysis · {formatDateShort(log.date)}
                      </div>
                      <PhotoAnalysisCard
                        analysis={log.aiAnalysis}
                        generatedAt={log.aiAnalysisAt}
                      />
                    </div>
                  );
                })()
              : null}
          </>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-sm font-semibold">Recent test history</h2>
        {results.length === 0 ? (
          <p className="mt-2 text-sm text-ink/60">
            No test results yet — try the{" "}
            <Link href="/test" className="underline">
              self-tests
            </Link>
            .
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-ink/5">
            {[...results].reverse().slice(0, 12).map((r) => {
              const t = tests[r.testId];
              return (
                <li
                  key={r.id}
                  className="flex items-center justify-between gap-3 py-2 text-sm"
                >
                  <div className="min-w-0">
                    <div className="font-medium">{t?.shortName ?? r.testId}</div>
                    <div className="text-xs text-ink/50">
                      {formatDateLong(r.date)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="tabular-nums">
                      {formatNum(r.injured)} {t?.unit}
                    </div>
                    <div
                      className={
                        "text-[10px] font-medium " +
                        (r.pass ? "text-mint-700" : "text-coral-500")
                      }
                    >
                      {r.pass ? "PASS" : "below"}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function dateOf(
  logs: { date: string; photoId?: string }[],
  photoId: string,
): string {
  const m = logs.find((l) => l.photoId === photoId);
  return m ? formatDateShort(m.date) : "";
}

function formatNum(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(1);
}
