"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getProtocol, getPhaseByIndex, getPhaseByWeek } from "@/lib/protocols";
import { tests } from "@/lib/tests";
import {
  getProfile,
  getPhaseOverride,
  getTestResults,
} from "@/lib/storage";
import { weeksSince } from "@/lib/date";

export default function TestListPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!getProfile()) {
      router.replace("/onboarding");
      return;
    }
    setReady(true);
  }, [router]);

  const data = useMemo(() => {
    if (!ready) return null;
    const profile = getProfile()!;
    const protocol = getProtocol(profile.injuryType);
    const week = weeksSince(profile.injuryDate);
    const override = getPhaseOverride();
    const phase = override
      ? getPhaseByIndex(protocol, override.phaseIndex)
      : getPhaseByWeek(protocol, week);
    const results = getTestResults();
    return { phase, results };
  }, [ready]);

  if (!data) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-ink/40">
        Loading…
      </div>
    );
  }

  const { phase, results } = data;

  return (
    <div className="space-y-5">
      <header>
        <Link
          href="/"
          className="text-xs uppercase tracking-wider text-ink/50 hover:text-ink"
        >
          ← Home
        </Link>
        <h1 className="mt-1 text-2xl font-semibold">Self-tests</h1>
        <p className="text-sm text-ink/60">
          Pass criteria pulled from sports medicine research. Save a result and
          it'll trend on your progress page.
        </p>
      </header>

      <section className="space-y-2">
        {phase.testIds.map((id) => {
          const t = tests[id];
          if (!t) return null;
          const latest = [...results]
            .reverse()
            .find((r) => r.testId === id);
          return (
            <Link
              key={id}
              href={`/test/${id}`}
              className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-soft transition hover:bg-ink/[0.02]"
            >
              <div className="min-w-0">
                <div className="font-medium">{t.name}</div>
                <div className="mt-0.5 truncate text-xs text-ink/60">
                  {t.measure}
                </div>
                {latest ? (
                  <div className="mt-1 text-xs">
                    Last:{" "}
                    <span className="tabular-nums">
                      {formatVal(latest.injured)} {t.unit}
                    </span>{" "}
                    <span
                      className={
                        "ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium " +
                        (latest.pass
                          ? "bg-mint-100 text-mint-700"
                          : "bg-amber-400/15 text-amber-500")
                      }
                    >
                      {latest.pass ? "PASS" : "below target"}
                    </span>
                  </div>
                ) : (
                  <div className="mt-1 text-xs text-ink/40">No result yet</div>
                )}
              </div>
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4 text-ink/30"
              >
                <path d="m8 5 5 5-5 5" strokeLinecap="round" />
              </svg>
            </Link>
          );
        })}
      </section>

      <details className="rounded-2xl bg-white p-4 shadow-soft">
        <summary className="cursor-pointer text-sm font-medium text-ink/70">
          All tests in the catalog
        </summary>
        <div className="mt-3 space-y-2">
          {Object.values(tests)
            .filter((t) => !phase.testIds.includes(t.id))
            .map((t) => (
              <Link
                key={t.id}
                href={`/test/${t.id}`}
                className="block rounded-xl border border-ink/5 p-3 text-sm hover:bg-ink/5"
              >
                <div className="font-medium">{t.name}</div>
                <div className="text-xs text-ink/60">{t.measure}</div>
              </Link>
            ))}
        </div>
      </details>
    </div>
  );
}

function formatVal(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(1);
}
