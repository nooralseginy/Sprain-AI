"use client";

import { useState } from "react";
import Link from "next/link";
import PhotoCompare from "@/components/PhotoCompare";
import PhotoThumb from "@/components/PhotoThumb";
import Screen, { Loading, Tick } from "@/components/Screen";
import TrendChart from "@/components/TrendChart";
import { formatDateShort } from "@/lib/date";
import { phaseTitle, withUnit } from "@/lib/format";
import { computeScore, computeStreak, KEY_FUNCTIONAL_TESTS } from "@/lib/score";
import { setPhaseOverride } from "@/lib/storage";
import { evaluatePass, tests } from "@/lib/tests";
import { useRecovery } from "@/lib/useRecovery";

export default function ProgressPage() {
  const { data, refresh } = useRecovery();
  const [picked, setPicked] = useState<string[]>([]);
  if (!data) return <Loading />;
  const { protocol, phase, results, daily, exercises } = data;

  const score = computeScore(daily, results);
  const streak = computeStreak(daily, exercises.map((e) => e.date));
  const tested = (ids: string[]) => results.some((r) => ids.includes(r.testId));
  const parts: [string, number | null][] = [
    ["Pain", daily.length ? score.pain : null],
    ["Swelling", daily.length ? score.swelling : null],
    ["Function", tested(KEY_FUNCTIONAL_TESTS) ? score.function : null],
    ["Self-report", tested(["faamAdl", "faamSport"]) ? score.selfReport : null],
  ];
  const untested = parts.some(([, v]) => v === null);

  const criteria = phase.progressionCriteria.map((c) => {
    const t = tests[c.testId];
    const latest = [...results].reverse().find((r) => r.testId === c.testId);
    return { ...c, test: t, latest, met: !!t && !!latest && evaluatePass(t, latest.injured, latest.uninjured, c.pass) };
  });
  const next = protocol.phases[phase.index + 1];
  const ready = criteria.length > 0 && criteria.every((c) => c.met);

  const line = (key: "pain" | "swelling") => daily.map((d) => ({ date: formatDateShort(d.date), injured: d[key] }));
  const photos = daily.filter((d) => d.photoId);
  // Keep the older photo on the left, whichever was tapped first.
  const choose = (id: string) => {
    const next = picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id].slice(-2);
    const order = photos.map((p) => p.photoId);
    setPicked(next.sort((a, b) => order.indexOf(a) - order.indexOf(b)));
  };
  const dateOf = (id: string) => formatDateShort(photos.find((p) => p.photoId === id)!.date);

  return (
    <Screen
      phase={phase.index}
      field={
        <>
          <h1 className="mt-5 text-[17px] font-semibold">Recovery score</h1>
          <p className="mt-1 text-[clamp(6rem,30vw,9rem)] font-bold leading-[.86] tabular-nums tracking-[-0.065em] lg:text-[11rem]">{daily.length ? score.overall : "–"}</p>
          <dl className="mt-6 grid grid-cols-4 gap-3">
            {parts.map(([name, value]) => (
              <div key={name}>
                <dt className="field-soft text-[13px]">{name}</dt>
                <dd className="text-2xl font-bold tabular-nums tracking-[-0.03em]">{value ?? "–"}</dd>
              </div>
            ))}
          </dl>
          <p className="field-soft mt-5 text-[15px] leading-relaxed">
            {!daily.length
              ? "Check in once to get your first score."
              : untested
                ? "Out of 100. Anything you haven’t tested counts as 50 for now."
                : streak > 1
                  ? `Out of 100. You’re on a ${streak}-day streak.`
                  : "Out of 100, from your latest check-in and tests."}
          </p>
        </>
      }
    >
      <section>
        <h2 className="h-section">{ready && next ? "Ready to move on" : next ? "Before the next phase" : "Before full sport"}</h2>
        {ready && next ? (
          <>
            <p className="mt-2 leading-relaxed">You’ve met every goal for {phaseTitle(phase)}. Next is <b>{phaseTitle(next)}</b>.</p>
            <button onClick={() => { setPhaseOverride({ phaseIndex: next.index, setAt: new Date().toISOString() }); refresh(); window.scrollTo(0, 0); }} className="btn btn-main mt-5">Move to the next phase</button>
          </>
        ) : null}
        {criteria.length ? (
          <ul className="mt-3">
            {criteria.map((c) => (
              <li key={c.testId + c.description}>
                <Link href={`/test/${c.testId}`} className="row">
                  <Tick on={c.met} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug">{c.description}</span>
                    <span className="block text-[15px] text-muted">{c.latest && c.test ? `Last result ${withUnit(c.latest.injured, c.test.unit)}` : "Not tested yet"}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 leading-relaxed text-muted">There’s no test for this phase. Consistency is what counts.</p>
        )}
      </section>

      <section className="mt-12">
        <h2 className="h-section">This phase</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed marker:text-muted">{phase.goals.map((g) => <li key={g}>{g}</li>)}</ul>
      </section>

      <section className="mt-12">
        <h2 className="h-section">Pain</h2>
        <div className="mt-4"><TrendChart data={line("pain")} domain={[0, 10]} label="Pain out of 10" /></div>
      </section>
      <section className="mt-12">
        <h2 className="h-section">Swelling</h2>
        <div className="mt-4"><TrendChart data={line("swelling")} domain={[0, 10]} label="Swelling out of 10" /></div>
      </section>

      <section className="mt-12">
        <h2 className="h-section">Photos</h2>
        {photos.length === 0 ? (
          <p className="mt-2 text-muted">Add one when you <Link href="/log" className="link">check in</Link>.</p>
        ) : (
          <>
            {photos.length > 1 ? <p className="mt-1 text-muted">Pick two to compare.</p> : null}
            <div className="-mx-6 mt-4 flex gap-3 overflow-x-auto px-6 py-1">
              {photos.map((d) => {
                const id = d.photoId!;
                const on = picked.includes(id);
                return (
                  <button key={id} aria-pressed={on} onClick={() => choose(id)} className="flex-none text-left text-sm text-muted">
                    <PhotoThumb id={id} alt={`Ankle on ${formatDateShort(d.date)}`} className={`h-28 w-28 ${on ? "outline outline-[3px] outline-field" : ""}`} />
                    <span className="mt-1.5 block">{formatDateShort(d.date)}</span>
                  </button>
                );
              })}
            </div>
            {picked.length === 2 ? <div className="mt-5"><PhotoCompare key={picked.join()} leftId={picked[0]} rightId={picked[1]} leftLabel={dateOf(picked[0])} rightLabel={dateOf(picked[1])} /></div> : null}
          </>
        )}
      </section>

      {results.length ? (
        <section className="mt-12">
          <h2 className="h-section">Recent tests</h2>
          <ul className="mt-2">
            {[...results].reverse().slice(0, 12).map((r) => {
              const t = tests[r.testId];
              return (
                <li key={r.id} className="row">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{t?.shortName ?? r.testId}</span>
                    <span className="block text-[15px] text-muted">{formatDateShort(r.date)}, {r.pass ? "on target" : "below target"}</span>
                  </span>
                  <span className="text-xl font-bold tabular-nums tracking-[-0.03em]">{withUnit(r.injured, t?.unit ?? "")}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </Screen>
  );
}
