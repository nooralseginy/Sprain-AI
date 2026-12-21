"use client";

import type { DailyLog } from "@/lib/storage";
import type { Protocol } from "@/lib/protocols/types";
import { phaseLabel } from "@/lib/format";
import { daysSince, parseISODate } from "@/lib/date";

/** Each phase gets an equal stretch, so a one-week phase is still readable. */
function position(protocol: Protocol, day: number): number {
  const n = protocol.phases.length;
  for (const [i, p] of protocol.phases.entries()) {
    const start = p.weekStart * 7;
    const end = p.weekEnd * 7;
    if (day < end) return ((i + Math.max(0, day - start) / (end - start)) / n) * 100;
  }
  return 100;
}

export default function PainPath({
  protocol,
  phaseIndex,
  injuryDate,
  daily,
}: {
  protocol: Protocol;
  phaseIndex: number;
  injuryDate: string;
  daily: DailyLog[];
}) {
  const start = parseISODate(injuryDate).getTime();
  const points = daily
    .map((d) => ({ day: Math.round((parseISODate(d.date).getTime() - start) / 864e5), pain: d.pain }))
    .filter((p) => p.day >= 0)
    .map((p) => ({ x: position(protocol, p.day), y: 92 - p.pain * 8.4 }));
  const last = points[points.length - 1];
  const now = position(protocol, daysSince(injuryDate));
  const latest = daily[daily.length - 1];

  return (
    <figure className="mt-7">
      <figcaption className="field-soft text-[15px]">
        {latest ? <>Pain, <b className="font-semibold text-onfield">{latest.pain} out of 10</b> at last check-in</> : "Check in to start your pain line"}
      </figcaption>
      <div className={`relative mt-2 ${last ? "h-28 lg:h-40" : "h-8"}`} aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <line x1="0" x2="100" y1="92" y2="92" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          {points.length > 1 ? (
            <polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          ) : null}
        </svg>
        <span className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-onfield" style={{ left: `clamp(8px, ${last ? last.x : now}%, calc(100% - 8px))`, top: `${last ? last.y : 92}%` }} />
      </div>
      <ol className="mt-2 grid text-[13px]" style={{ gridTemplateColumns: `repeat(${protocol.phases.length}, minmax(0, 1fr))` }}>
        {protocol.phases.map((p) => (
          <li key={p.index} aria-current={p.index === phaseIndex ? "step" : undefined} className={`truncate pr-1 ${p.index === phaseIndex ? "font-bold" : "field-soft"}`}>
            {phaseLabel(p)}
          </li>
        ))}
      </ol>
    </figure>
  );
}
