"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  tests,
  faamAdlItems,
  faamSportItems,
  scoreFaam,
  evaluatePass,
  computeLSI,
  type AnkleTest,
  type LikertAnswer,
  type Comparison,
} from "@/lib/tests";
import { phaseTarget } from "@/lib/protocols";
import { sources } from "@/lib/protocols/sources";
import { addTestResult, getTestResults } from "@/lib/storage";
import { todayISO, formatDateShort } from "@/lib/date";
import Scale from "@/components/Scale";
import Screen, { Loading, Tick } from "@/components/Screen";
import SymmetryBar from "@/components/SymmetryBar";
import TrendChart from "@/components/TrendChart";
import { num, withUnit } from "@/lib/format";
import { useRecovery } from "@/lib/useRecovery";

export default function TestRunnerPage() {
  const { testId } = useParams<{ testId: string }>();
  const router = useRouter();
  const test = tests[testId];

  if (!test) {
    return (
      <div className="grid min-h-dvh place-items-center text-center">
        <p>
          That test doesn’t exist.
          <br />
          <Link href="/test" className="link font-semibold">Back to tests</Link>
        </p>
      </div>
    );
  }

  return <Runner test={test} onDone={() => router.push("/test")} />;
}

function Runner({ test, onDone }: { test: AnkleTest; onDone: () => void }) {
  const { data } = useRecovery();
  const [injured, setInjured] = useState<string>("");
  const [uninjured, setUninjured] = useState<string>("");
  const [adl, setAdl] = useState<LikertAnswer[]>(
    Array(faamAdlItems.length).fill(null),
  );
  const [sport, setSport] = useState<LikertAnswer[]>(
    Array(faamSportItems.length).fill(null),
  );
  const [saved, setSaved] = useState<string | null>(null);

  const source = sources[test.sourceId];
  const numeric = ["single-injured", "bilateral", "lsi-bilateral", "girth-bilateral"].includes(test.input);

  // Changing the answer after saving makes it a new result.
  useEffect(() => setSaved(null), [injured, uninjured, adl, sport]);

  const trendData = useMemo(() => {
    const results = getTestResults().filter((r) => r.testId === test.id);
    return results.map((r) => ({
      date: formatDateShort(r.date),
      injured: r.injured,
      uninjured: r.uninjured,
    }));
  }, [test.id, saved]);

  const numericInjured = parseFloat(injured);
  const numericUninjured = uninjured === "" ? undefined : parseFloat(uninjured);

  let computedInjured: number | null = null;
  let computedUninjured: number | undefined = undefined;
  if (test.input === "faam-adl") {
    const s = scoreFaam(adl, faamAdlItems.length);
    computedInjured = isFinite(s) ? s : null;
  } else if (test.input === "faam-sport") {
    const s = scoreFaam(sport, faamSportItems.length);
    computedInjured = isFinite(s) ? s : null;
  } else if (!isNaN(numericInjured)) {
    computedInjured = numericInjured;
    if (numericUninjured !== undefined && !isNaN(numericUninjured)) {
      computedUninjured = numericUninjured;
    }
  }

  const target = (data && phaseTarget(data.phase, test.id)) ?? test.pass;
  const passNow =
    computedInjured !== null
      ? evaluatePass(test, computedInjured, computedUninjured, target)
      : null;
  const lsi =
    computedInjured !== null && computedUninjured !== undefined
      ? computeLSI(test, computedInjured, computedUninjured)
      : null;

  const canSave =
    computedInjured !== null &&
    (test.input === "single-injured" ||
    test.input === "scale-0-10" ||
    test.input === "faam-adl" ||
    test.input === "faam-sport"
      ? true
      : computedUninjured !== undefined);

  function save() {
    if (computedInjured === null) return;
    addTestResult({
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}`,
      date: todayISO(),
      testId: test.id,
      injured: computedInjured,
      uninjured: computedUninjured,
      pass: evaluatePass(test, computedInjured, computedUninjured, target),
    });
    setSaved(`${computedInjured}`);
  }

  if (!data) return <Loading />;

  return (
    <Screen
      phase={data.phase.index}
      back={{ href: "/test", label: "Tests" }}
      field={
        <>
          <h1 className="mt-6 text-[clamp(2.4rem,10.5vw,3.75rem)] font-bold leading-[1.02] tracking-[-0.045em] [text-wrap:balance]">
            {test.name}
          </h1>
          <p className="mt-4 text-[17px] leading-relaxed">{explainPass(test, target)}</p>
        </>
      }
    >
      <section>
        <h2 className="h-section">How to do it</h2>
        <p className="mt-3 text-[17px] leading-relaxed">{test.protocol}</p>
        {test.cue ? <p className="mt-4 border-l-2 border-field pl-4 font-semibold leading-relaxed">{test.cue}</p> : null}
        <p className="mt-4 text-[15px] text-muted">
          You need: {test.equipment}
          {source ? (
            <>
              <br />
              <a href={source.url} target="_blank" rel="noreferrer" className="link">{source.authors} ({source.year})</a>
            </>
          ) : null}
        </p>
      </section>

      <section className="mt-10">
        {test.input === "scale-0-10" ? (
          <Scale label={test.id === "walkingPain" ? "Pain while walking" : "Pain right now"} value={injured === "" ? null : Number(injured)} onChange={(v) => setInjured(String(v))} low="None" high="Worst" />
        ) : (
          <h2 className="h-section">Your result</h2>
        )}
        {numeric ? <NumberInput label={`Injured side (${test.unit})`} value={injured} onChange={setInjured} /> : null}
        {numeric && test.input !== "single-injured" ? <NumberInput label={`Other side (${test.unit})`} value={uninjured} onChange={setUninjured} /> : null}
        {test.input === "faam-adl" ? <FaamForm items={faamAdlItems} answers={adl} setAnswers={setAdl} /> : null}
        {test.input === "faam-sport" ? <FaamForm items={faamSportItems} answers={sport} setAnswers={setSport} /> : null}

        {computedInjured !== null ? (
          <div className="mt-8" aria-live="polite">
            <div className="flex items-end justify-between gap-4">
              <span className="text-6xl font-bold tabular-nums leading-none tracking-[-0.05em]">
                {num(computedInjured)}
                <span className="ml-1 text-xl tracking-normal text-muted">{test.unit}</span>
              </span>
              <span className="flex items-center gap-2 font-semibold">
                <Tick on={!!passNow} className="h-6 w-6" />
                {passNow ? "On target" : "Below target"}
              </span>
            </div>
            {computedUninjured !== undefined ? (
              <div className="mt-6">
                <SymmetryBar injured={computedInjured} uninjured={computedUninjured} unit={test.unit} />
                {lsi !== null ? <p className="mt-3 text-[15px] text-muted">{lsi}% of your other side</p> : null}
              </div>
            ) : null}
          </div>
        ) : null}

        <button onClick={save} disabled={!canSave || saved !== null} className="btn btn-main mt-8">
          {saved !== null ? "Saved" : "Save result"}
        </button>
        {saved !== null ? (
          <p className="mt-4 flex justify-center gap-6 font-semibold">
            <Link href="/progress" className="link">See progress</Link>
            <button type="button" className="link" onClick={onDone}>Back to tests</button>
          </p>
        ) : null}
      </section>

      <section className="mt-12">
        <h2 className="h-section">Over time</h2>
        <div className="mt-4">
          <TrendChart data={trendData} unit={test.unit === "%" ? "%" : ""} label={test.shortName} />
        </div>
        {trendData.some((d) => d.uninjured !== undefined) ? <p className="mt-3 text-[15px] text-muted">The dashed line is your other side.</p> : null}
      </section>
    </Screen>
  );
}

function NumberInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="mt-4 block">
      <span className="text-[15px] text-muted">{label}</span>
      <input type="number" inputMode="decimal" min="0" step="0.1" value={value} onChange={(e) => onChange(e.target.value)} className="input mt-1.5 text-2xl font-bold tabular-nums" />
    </label>
  );
}

const difficulty = ["Unable", "Extreme", "Moderate", "Slight", "None"];

function FaamForm({ items, answers, setAnswers }: { items: string[]; answers: LikertAnswer[]; setAnswers: (a: LikertAnswer[]) => void }) {
  const answered = answers.filter((a) => a !== null).length;
  return (
    <div>
      <p className="mt-2 leading-relaxed text-muted">
        How much difficulty did you have with each over the past week? Skip up to 10% if they don’t apply. {answered} of {items.length} answered.
      </p>
      {items.map((item, i) => (
        <fieldset key={item} className="border-b border-line py-5">
          <legend className="float-left mb-3 w-full font-semibold leading-snug">{item}</legend>
          <div className="clear-both grid grid-cols-5 gap-1">
            {difficulty.map((text, v) => (
              <button
                key={v}
                type="button"
                aria-pressed={answers[i] === v}
                onClick={() => {
                  const n = [...answers];
                  n[i] = v as LikertAnswer;
                  setAnswers(n);
                }}
                className={`min-h-[48px] rounded-lg text-[13px] font-semibold transition ${answers[i] === v ? "bg-field text-onfield" : "bg-sunk text-ink"}`}
              >
                {text}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

function explainPass(test: AnkleTest, c: Comparison): string {
  switch (c.kind) {
    case "absolute-max":
      return `Target: ${withUnit(c.target, test.unit)} or less.`;
    case "absolute-below":
      return `Target: under ${withUnit(c.target, test.unit)}.`;
    case "absolute-min":
      return `Target: ${withUnit(c.target, test.unit)} or more.`;
    case "abs-diff-max":
      return `Target: within ${withUnit(c.target, test.unit)} of your other side.`;
    case "lsi-min":
      return `Target: at least ${Math.round(c.target * 100)}% of your other side.`;
    case "lsi-min-or-absolute-min":
      return `Target: ${withUnit(c.target, test.unit)}, or ${Math.round(c.lsi * 100)}% of your other side.`;
    case "info":
      return "Tracked over time.";
  }
}
