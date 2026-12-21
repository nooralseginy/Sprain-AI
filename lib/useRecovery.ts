"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getPhaseByIndex, getPhaseByWeek, getProtocol } from "./protocols";
import { daysSince, todayISO, weeksSince } from "./date";
import {
  getDailyLogs,
  getExerciseLogs,
  getPhaseOverride,
  getProfile,
  getTestResults,
} from "./storage";

function snapshot() {
  const profile = getProfile();
  if (!profile) return null;
  const protocol = getProtocol(profile.injuryType);
  const week = weeksSince(profile.injuryDate);
  const override = getPhaseOverride();
  const phase = override
    ? getPhaseByIndex(protocol, override.phaseIndex)
    : getPhaseByWeek(protocol, week);
  const today = todayISO();
  const exercises = getExerciseLogs().filter((e) => e.done);
  return {
    profile,
    protocol,
    phase,
    week,
    today,
    day: daysSince(profile.injuryDate),
    daily: getDailyLogs(),
    results: getTestResults(),
    exercises,
    doneToday: new Set(
      exercises.filter((e) => e.date === today).map((e) => e.exerciseId),
    ),
  };
}

export type Recovery = NonNullable<ReturnType<typeof snapshot>>;

/** Everything the screens need from local storage. Null until loaded. */
export function useRecovery() {
  const router = useRouter();
  const [data, setData] = useState<Recovery | null>(null);
  const refresh = useCallback(() => setData(snapshot()), []);
  useEffect(() => {
    if (!getProfile()) router.replace("/onboarding");
    else refresh();
  }, [router, refresh]);
  return { data, refresh };
}
