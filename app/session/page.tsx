"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RedFlags from "@/components/RedFlags";
import { Loading } from "@/components/Screen";
import { sources } from "@/lib/protocols/sources";
import { clock, dose } from "@/lib/format";
import { setExerciseDone } from "@/lib/storage";
import { useRecovery } from "@/lib/useRecovery";

export default function SessionPage() {
  const { data, refresh } = useRecovery();
  const [at, setAt] = useState<number | null>(null);

  // Open on the tapped exercise, or the first one still to do.
  useEffect(() => {
    if (!data || at !== null) return;
    const list = data.phase.exercises;
    const asked = new URLSearchParams(window.location.search).get("at");
    const index = asked === null ? list.findIndex((e) => !data.doneToday.has(e.id)) : Number(asked);
    setAt(list[index] ? index : 0);
  }, [data, at]);

  if (!data || at === null) return <Loading />;
  const { phase, today, doneToday, daily } = data;
  const list = phase.exercises;
  const e = list[at];
  const left = list.filter((x) => !doneToday.has(x.id)).length;

  if (!e) {
    return (
      <main data-phase={phase.index} className="field flex min-h-dvh flex-col px-6 pb-[max(28px,env(safe-area-inset-bottom))] pt-24">
        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
          <h1 className="slide text-[clamp(4rem,19vw,7rem)] font-bold leading-[.9] tracking-[-0.06em]">{left ? "Good work." : "All done."}</h1>
          <p className="mt-5 text-[19px] leading-relaxed">
            {left ? `${left} of ${list.length} exercises left for today.` : `You finished all ${list.length} exercises for today.`}
          </p>
          <div className="mt-auto space-y-3 pt-10">
            {daily.some((d) => d.date === today) ? null : <Link href="/log" className="btn btn-onfield">Check in</Link>}
            <Link href="/" className="btn">Back to today</Link>
          </div>
        </div>
      </main>
    );
  }

  const done = doneToday.has(e.id);
  const source = e.sourceId ? sources[e.sourceId] : undefined;

  return (
    <main data-phase={phase.index} className="field flex min-h-dvh flex-col px-6 pb-[max(20px,env(safe-area-inset-bottom))] pt-[max(18px,env(safe-area-inset-top))]">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
        <div className="flex gap-1.5" role="img" aria-label={`Exercise ${at + 1} of ${list.length}`}>
          {list.map((x, i) => (
            <span key={x.id} className={`h-1 flex-1 rounded-full bg-onfield transition-opacity ${doneToday.has(x.id) ? "" : i === at ? "opacity-60" : "opacity-25"}`} />
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between">
          <Link href="/" className="flex min-h-[44px] items-center pr-4 font-semibold">Close</Link>
          <span className="field-soft tabular-nums">{at + 1} of {list.length}</span>
        </div>

        <div key={e.id} className="slide flex flex-1 flex-col">
          <h1 className="mt-6 text-[clamp(2.4rem,10.5vw,3.75rem)] font-bold leading-[1.02] tracking-[-0.045em] [text-wrap:balance]">{e.name}</h1>
          <p className="mt-4 text-[21px] font-semibold">{dose(e)}</p>
          {e.holdSeconds ? <Timer seconds={e.holdSeconds} /> : null}
          <p className="mt-7 text-[18px] leading-relaxed">{e.instructions}</p>
          {e.cue ? <p className="mt-5 border-l-2 border-current pl-4 text-[18px] font-semibold leading-relaxed">{e.cue}</p> : null}
          {source ? (
            <a href={source.url} target="_blank" rel="noreferrer" className="field-soft link mt-6 self-start text-[15px]">
              {source.authors} ({source.year})
            </a>
          ) : null}
          <RedFlags className="field-soft link mt-3 self-start py-2 text-[15px]" />
        </div>

        <div className="field sticky bottom-0 -mx-1 mt-8 px-1 pb-2 pt-3">
          <button
            className="btn btn-onfield"
            onClick={() => {
              setExerciseDone(today, e.id, true);
              refresh();
              setAt(at + 1);
            }}
          >
            {done ? "Next" : "Done"}
          </button>
          <div className="mt-1 flex justify-between font-semibold">
            <button disabled={at === 0} onClick={() => setAt(at - 1)} className="min-h-[48px] pr-6 disabled:opacity-0">Back</button>
            {done ? (
              <button onClick={() => { setExerciseDone(today, e.id, false); refresh(); }} className="min-h-[48px] pl-6">Mark not done</button>
            ) : (
              <button onClick={() => setAt(at + 1)} className="min-h-[48px] pl-6">Skip</button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function Timer({ seconds }: { seconds: number }) {
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState(seconds);
  const running = endsAt !== null;

  // Counts to a fixed end time, so it stays right if the phone slows the page down.
  useEffect(() => {
    if (endsAt === null) return;
    const id = setInterval(() => {
      const now = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setLeft(now);
      if (now === 0) {
        setEndsAt(null);
        navigator.vibrate?.(200);
      }
    }, 200);
    return () => clearInterval(id);
  }, [endsAt]);

  return (
    <button
      onClick={() => {
        if (running) return setEndsAt(null);
        const from = left === 0 ? seconds : left;
        setLeft(from);
        setEndsAt(Date.now() + from * 1000);
      }}
      className="relative mt-6 flex min-h-[76px] items-center justify-between overflow-hidden rounded-3xl border-2 border-current px-6"
    >
      <span className="absolute inset-0 origin-left bg-current opacity-[.16] transition-transform duration-200 ease-linear" style={{ transform: `scaleX(${1 - left / seconds})` }} aria-hidden="true" />
      <span className="relative text-4xl font-bold tabular-nums tracking-[-0.04em]">{clock(left)}</span>
      <span className="relative font-semibold">{running ? "Pause" : left === 0 ? "Again" : left < seconds ? "Resume" : "Start timer"}</span>
    </button>
  );
}
