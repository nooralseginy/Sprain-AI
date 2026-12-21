"use client";

import { tests, evaluatePass, computeLSI } from "./tests";
import type { DailyLog, TestResult } from "./storage";

export type ScoreBreakdown = {
  overall: number;
  pain: number;
  swelling: number;
  function: number;
  selfReport: number;
};

export const KEY_FUNCTIONAL_TESTS = [
  "heelRaise",
  "singleLegBalanceEO",
  "singleLegBalanceEC",
  "wblt",
  "singleLegHopDistance",
  "sideHop",
  "yBalanceAnt",
];

function latestResult(
  testId: string,
  results: TestResult[],
): TestResult | null {
  const filtered = results
    .filter((r) => r.testId === testId)
    .sort((a, b) => b.date.localeCompare(a.date));
  return filtered[0] ?? null;
}

function painScore(daily: DailyLog[]): number {
  const last = daily[daily.length - 1];
  if (!last) return 50;
  return Math.round(((10 - last.pain) / 10) * 100);
}

function swellingScore(daily: DailyLog[]): number {
  const last = daily[daily.length - 1];
  if (!last) return 50;
  return Math.round(((10 - last.swelling) / 10) * 100);
}

function functionalScore(results: TestResult[]): number {
  const sub: number[] = [];
  for (const testId of KEY_FUNCTIONAL_TESTS) {
    const r = latestResult(testId, results);
    if (!r) continue;
    const t = tests[testId];
    if (!t) continue;
    const lsi = computeLSI(t, r.injured, r.uninjured);
    if (lsi !== null) {
      sub.push(Math.min(100, lsi));
      continue;
    }
    const pass = evaluatePass(t, r.injured, r.uninjured);
    sub.push(pass ? 90 : 60);
  }
  if (sub.length === 0) return 50;
  return Math.round(sub.reduce((a, b) => a + b, 0) / sub.length);
}

function selfReportScore(results: TestResult[]): number {
  const adl = latestResult("faamAdl", results);
  const sport = latestResult("faamSport", results);
  if (!adl && !sport) return 50;
  if (adl && !sport) return Math.round(adl.injured);
  if (!adl && sport) return Math.round(sport.injured);
  if (adl && sport) return Math.round((adl.injured + sport.injured) / 2);
  return 50;
}

export function computeScore(
  daily: DailyLog[],
  results: TestResult[],
): ScoreBreakdown {
  const sortedDaily = [...daily].sort((a, b) => a.date.localeCompare(b.date));
  const pain = painScore(sortedDaily);
  const swelling = swellingScore(sortedDaily);
  const fn = functionalScore(results);
  const sr = selfReportScore(results);
  const overall = Math.round(
    pain * 0.3 + swelling * 0.2 + fn * 0.3 + sr * 0.2,
  );
  return { overall, pain, swelling, function: fn, selfReport: sr };
}

export function computeStreak(
  dailyLogs: DailyLog[],
  exerciseDoneDates: string[],
): number {
  const allDates = new Set<string>([
    ...dailyLogs.map((d) => d.date),
    ...exerciseDoneDates,
  ]);
  if (allDates.size === 0) return 0;
  const sorted = Array.from(allDates).sort().reverse();
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (sorted.includes(iso)) {
      streak += 1;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}
