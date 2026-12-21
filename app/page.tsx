"use client";

import Link from "next/link";
import PainPath from "@/components/PainPath";
import RedFlags from "@/components/RedFlags";
import Screen, { Chevron, Loading, Tick } from "@/components/Screen";
import { dose, phaseTitle } from "@/lib/format";
import { useRecovery } from "@/lib/useRecovery";

export default function TodayPage() {
  const { data } = useRecovery();
  if (!data) return <Loading />;
  const { profile, protocol, phase, day, daily, today, doneToday } = data;
  const done = phase.exercises.filter((e) => doneToday.has(e.id)).length;
  const total = phase.exercises.length;
  const log = daily.find((d) => d.date === today);

  return (
    <Screen
      phase={phase.index}
      field={
        <>
          <h1 className="mt-5 text-[clamp(5rem,24vw,7.5rem)] font-bold leading-[.86] tracking-[-0.065em] lg:text-[9rem]">
            Day {day}
          </h1>
          <p className="mt-4 text-[19px] font-semibold leading-snug">{phaseTitle(phase)}</p>
          <p className="field-soft text-[15px]">
            {profile.injuredSide === "L" ? "Left" : "Right"} ankle, phase {phase.index + 1} of {protocol.phases.length}
          </p>
          <PainPath protocol={protocol} phaseIndex={phase.index} injuryDate={profile.injuryDate} daily={daily} />
          {done < total ? (
            <Link href="/session" className="btn btn-onfield mt-7">{done ? "Continue session" : "Start session"}</Link>
          ) : (
            <Link href={log ? "/progress" : "/log"} className="btn btn-onfield mt-7">{log ? "See your progress" : "Session done. Check in"}</Link>
          )}
        </>
      }
    >
      <section>
        <div className="flex items-baseline justify-between">
          <h2 className="h-section">Today</h2>
          <span className="text-muted tabular-nums">{done} of {total} done</span>
        </div>
        <ul className="mt-2">
          {phase.exercises.map((e, i) => (
            <li key={e.id}>
              <Link href={`/session?at=${i}`} className="row">
                <Tick on={doneToday.has(e.id)} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold leading-snug">{e.name}</span>
                  <span className="block text-[15px] text-muted">{dose(e)}</span>
                </span>
                <span className="sr-only">{doneToday.has(e.id) ? "Done" : "Not done"}</span>
                <Chevron />
              </Link>
            </li>
          ))}
          <li>
            <Link href="/log" className="row">
              <Tick on={!!log} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-snug">Check in</span>
                <span className="block text-[15px] text-muted">{log ? `Pain ${log.pain}, swelling ${log.swelling}` : "Pain, swelling and a photo"}</span>
              </span>
              <Chevron />
            </Link>
          </li>
        </ul>
      </section>

      {phase.warnings.length > 0 ? (
        <section className="mt-10">
          <h2 className="h-section">Take care</h2>
          <ul className="mt-3 space-y-3 leading-relaxed">
            {phase.warnings.map((w) => <li key={w}>{w}</li>)}
          </ul>
        </section>
      ) : null}
      <div className="mt-6"><RedFlags /></div>
    </Screen>
  );
}
