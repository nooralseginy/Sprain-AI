"use client";

import Link from "next/link";
import Screen, { Chevron, Loading } from "@/components/Screen";
import { withUnit } from "@/lib/format";
import { phaseTarget, type Phase } from "@/lib/protocols";
import { evaluatePass, tests, type AnkleTest } from "@/lib/tests";
import type { TestResult } from "@/lib/storage";
import { useRecovery } from "@/lib/useRecovery";

export default function TestListPage() {
  const { data } = useRecovery();
  if (!data) return <Loading />;
  const { phase, results } = data;
  const now = phase.testIds.map((id) => tests[id]).filter(Boolean);
  const rest = Object.values(tests).filter((t) => !phase.testIds.includes(t.id));

  return (
    <Screen
      phase={phase.index}
      field={
        <>
          <h1 className="mt-6 text-[clamp(3.5rem,17vw,6rem)] font-bold leading-[.9] tracking-[-0.06em]">Tests</h1>
          <p className="mt-4 max-w-sm text-[17px] leading-relaxed">Measure your ankle against targets from sports medicine research.</p>
        </>
      }
    >
      <h2 className="h-section">For this phase</h2>
      <List items={now} results={results} phase={phase} />
      <details className="mt-10">
        <summary className="h-section cursor-pointer">Every other test</summary>
        <List items={rest} results={results} phase={phase} />
      </details>
    </Screen>
  );
}

function List({ items, results, phase }: { items: AnkleTest[]; results: TestResult[]; phase: Phase }) {
  return (
    <ul className="mt-2">
      {items.map((t) => {
        const latest = [...results].reverse().find((r) => r.testId === t.id);
        const met = latest && evaluatePass(t, latest.injured, latest.uninjured, phaseTarget(phase, t.id));
        return (
          <li key={t.id}>
            <Link href={`/test/${t.id}`} className="row">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-snug">{t.name}</span>
                <span className="block text-[15px] leading-snug text-muted">{latest ? (met ? "On target" : "Below target") : "Not tested yet"}</span>
              </span>
              {latest ? <span className="text-xl font-bold tabular-nums tracking-[-0.03em]">{withUnit(latest.injured, t.unit)}</span> : null}
              <Chevron />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
