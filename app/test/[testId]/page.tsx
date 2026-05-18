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
} from "@/lib/tests";
import { sources } from "@/lib/protocols/sources";
import { addTestResult, getTestResults } from "@/lib/storage";
import { todayISO, formatDateShort } from "@/lib/date";
import SymmetryBar from "@/components/SymmetryBar";
import TrendChart from "@/components/TrendChart";

export default function TestRunnerPage() {
  const { testId } = useParams<{ testId: string }>();
  const router = useRouter();
  const test = tests[testId];

  if (!test) {
    return (
      <div className="space-y-4">
        <p className="text-ink/70">Test not found.</p>
        <Link href="/test" className="text-mint-700 underline">
          Back to tests
        </Link>
      </div>
    );
  }

  return <Runner test={test} onDone={() => router.push("/test")} />;
}

function Runner({ test, onDone }: { test: AnkleTest; onDone: () => void }) {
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

  const passNow =
    computedInjured !== null
      ? evaluatePass(test, computedInjured, computedUninjured)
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
      pass: evaluatePass(test, computedInjured, computedUninjured),
    });
    setSaved(`${computedInjured}`);
  }

  return (
    <div className="space-y-5">
      <header>
        <Link
          href="/test"
          className="text-xs uppercase tracking-wider text-ink/50 hover:text-ink"
        >
          ← Tests
        </Link>
        <h1 className="mt-1 text-2xl font-semibold">{test.name}</h1>
      </header>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-sm font-semibold text-ink/80">How to do it</h2>
        <p className="mt-1 text-sm text-ink/80">{test.protocol}</p>
        {test.cue ? (
          <p className="mt-3 rounded-lg bg-amber-400/10 px-3 py-2 text-sm text-ink/80">
            <span className="font-medium text-amber-500">Cue · </span>
            {test.cue}
          </p>
        ) : null}
        <p className="mt-3 text-xs text-ink/50">
          Equipment: {test.equipment}
        </p>
        {source ? (
          <a
            href={source.url}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-xs text-ink/50 underline"
          >
            Source: {source.authors} ({source.year})
          </a>
        ) : null}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-sm font-semibold text-ink/80">Enter your result</h2>

        {test.input === "scale-0-10" ? (
          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-ink/60">
                Pain right now
              </span>
              <span className="text-2xl font-semibold tabular-nums">
                {injured === "" ? "—" : injured}
                <span className="text-sm text-ink/50">/10</span>
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={1}
              value={injured === "" ? 0 : Number(injured)}
              onChange={(e) => setInjured(e.target.value)}
              className="mt-2 w-full"
            />
            <div className="flex justify-between text-[10px] text-ink/40">
              <span>none</span>
              <span>worst</span>
            </div>
          </div>
        ) : null}

        {test.input === "single-injured" ? (
          <SingleNumberInput
            label={`Injured side (${test.unit})`}
            value={injured}
            onChange={setInjured}
          />
        ) : null}

        {test.input === "bilateral" || test.input === "lsi-bilateral" ? (
          <>
            <SingleNumberInput
              label={`Injured side (${test.unit})`}
              value={injured}
              onChange={setInjured}
            />
            <SingleNumberInput
              label={`Uninjured side (${test.unit})`}
              value={uninjured}
              onChange={setUninjured}
            />
          </>
        ) : null}

        {test.input === "girth-bilateral" ? (
          <>
            <SingleNumberInput
              label="Injured ankle girth (cm)"
              value={injured}
              onChange={setInjured}
              step={0.1}
            />
            <SingleNumberInput
              label="Uninjured ankle girth (cm)"
              value={uninjured}
              onChange={setUninjured}
              step={0.1}
            />
          </>
        ) : null}

        {test.input === "faam-adl" ? (
          <FaamForm
            items={faamAdlItems}
            answers={adl}
            setAnswers={setAdl}
          />
        ) : null}
        {test.input === "faam-sport" ? (
          <FaamForm
            items={faamSportItems}
            answers={sport}
            setAnswers={setSport}
          />
        ) : null}

        {computedInjured !== null ? (
          <div className="mt-5 space-y-3">
            {computedUninjured !== undefined ? (
              <SymmetryBar
                injured={computedInjured}
                uninjured={computedUninjured}
                unit={test.unit}
                higherIsBetter={test.higherIsBetter}
              />
            ) : null}
            <div className="rounded-xl border border-ink/5 p-3 text-sm">
              <div className="flex items-baseline justify-between">
                <span className="text-ink/60">
                  {test.input.startsWith("faam") ? "Score" : "Result"}
                </span>
                <span className="text-xl font-semibold tabular-nums">
                  {formatNum(computedInjured)} {test.unit}
                </span>
              </div>
              {lsi !== null ? (
                <div className="mt-1 text-xs text-ink/60">
                  Symmetry: {lsi}%
                </div>
              ) : null}
              <div
                className={
                  "mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium " +
                  (passNow
                    ? "bg-mint-100 text-mint-700"
                    : "bg-coral-400/15 text-coral-600")
                }
              >
                {passNow ? "PASS criteria met" : "Below target"}
              </div>
              <p className="mt-2 text-xs text-ink/50">
                {explainPass(test)}
              </p>
            </div>
          </div>
        ) : null}

        <button
          onClick={save}
          disabled={!canSave}
          className={
            "mt-5 w-full rounded-xl px-4 py-3 text-base font-semibold transition " +
            (canSave
              ? "bg-mint-500 text-white hover:bg-mint-600"
              : "cursor-not-allowed bg-ink/10 text-ink/40")
          }
        >
          Save result
        </button>
        {saved ? (
          <div className="mt-3 text-center text-sm text-mint-700">
            Saved · view on{" "}
            <Link href="/progress" className="underline">
              Progress
            </Link>
            {" or "}
            <button
              type="button"
              className="underline"
              onClick={onDone}
            >
              back to tests
            </button>
          </div>
        ) : null}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-sm font-semibold text-ink/80">Your trend</h2>
        <div className="mt-2">
          <TrendChart
            data={trendData}
            unit={test.unit === "%" ? "%" : ""}
            invert={!test.higherIsBetter}
          />
        </div>
        <p className="mt-2 text-[11px] text-ink/40">
          Solid = injured · dashed = uninjured
        </p>
      </section>
    </div>
  );
}

function SingleNumberInput({
  label,
  value,
  onChange,
  step = 0.1,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  step?: number;
}) {
  return (
    <label className="mt-3 block">
      <span className="text-xs text-ink/60">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-ink/10 bg-bone px-4 py-2.5 text-base tabular-nums focus:border-mint-500 focus:outline-none"
      />
    </label>
  );
}

function FaamForm({
  items,
  answers,
  setAnswers,
}: {
  items: string[];
  answers: LikertAnswer[];
  setAnswers: (a: LikertAnswer[]) => void;
}) {
  const labels = [
    "Unable",
    "Extreme",
    "Moderate",
    "Slight",
    "No difficulty",
  ];
  return (
    <div className="mt-3 space-y-3">
      <p className="text-xs text-ink/50">
        Score each activity over the past week. Skip up to 10% if not
        applicable.
      </p>
      {items.map((item, i) => (
        <div key={item} className="rounded-xl border border-ink/5 p-3">
          <div className="text-sm">{item}</div>
          <div className="mt-2 grid grid-cols-5 gap-1">
            {[0, 1, 2, 3, 4].map((v) => (
              <button
                key={v}
                onClick={() => {
                  const n = [...answers];
                  n[i] = v as LikertAnswer;
                  setAnswers(n);
                }}
                className={
                  "rounded-md px-1 py-1.5 text-[10px] font-medium transition " +
                  (answers[i] === v
                    ? "bg-mint-500 text-white"
                    : "bg-ink/5 text-ink/60 hover:bg-ink/10")
                }
              >
                {labels[v]}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function explainPass(test: AnkleTest): string {
  const c = test.pass;
  switch (c.kind) {
    case "absolute-max":
      return `Pass: result ≤ ${c.target} ${test.unit}.`;
    case "absolute-min":
      return `Pass: result ≥ ${c.target} ${test.unit}.`;
    case "abs-diff-max":
      return `Pass: side-to-side difference ≤ ${c.target} ${test.unit}.`;
    case "lsi-min":
      return `Pass: limb symmetry ≥ ${Math.round(c.target * 100)}% of uninjured side.`;
    case "lsi-min-or-absolute-min":
      return `Pass: ${c.target}+ ${test.unit} or ${Math.round(c.lsi * 100)}% of uninjured side.`;
    case "info":
      return "Tracked over time.";
  }
}

function formatNum(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(1);
}
