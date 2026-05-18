"use client";

import type { Phase, Protocol } from "@/lib/protocols/types";

export default function PhaseHeader({
  protocol,
  phase,
  week,
}: {
  protocol: Protocol;
  phase: Phase;
  week: number;
}) {
  const phaseCount = protocol.phases.length;
  return (
    <section className="rounded-2xl bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-wider text-ink/50">
            {protocol.name}
          </div>
          <h2 className="mt-0.5 text-xl font-semibold">{phase.name}</h2>
          <div className="mt-1 text-sm text-ink/60">
            Week {week} · phase {phase.index + 1} of {phaseCount}
            {" · "}
            target window weeks {phase.weekStart}–{phase.weekEnd}
          </div>
        </div>
      </div>
      <div className="mt-4 flex w-full overflow-hidden rounded-full bg-ink/5">
        {protocol.phases.map((p) => {
          const active = p.index <= phase.index;
          const isCurrent = p.index === phase.index;
          return (
            <div
              key={p.index}
              className={
                "h-2 flex-1 " +
                (active
                  ? isCurrent
                    ? "bg-mint-500"
                    : "bg-mint-400"
                  : "bg-transparent")
              }
              title={p.shortName}
            />
          );
        })}
      </div>
      <ul className="mt-4 space-y-1.5 text-sm text-ink/80">
        {phase.goals.map((g) => (
          <li key={g} className="flex gap-2">
            <span className="mt-1.5 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full bg-mint-500" />
            {g}
          </li>
        ))}
      </ul>
    </section>
  );
}
