"use client";

export type TrendPoint = { date: string; injured?: number; uninjured?: number };

/** A plain line with its first and last values. Solid is injured, dashed is the other side. */
export default function TrendChart({
  data,
  unit = "",
  domain,
  label,
}: {
  data: TrendPoint[];
  unit?: string;
  domain?: [number, number];
  label: string;
}) {
  if (data.length === 0) {
    return <p className="py-4 text-muted">Nothing here yet. Your first result starts the line.</p>;
  }
  const values = data.flatMap((d) => [d.injured, d.uninjured]).filter((v): v is number => v !== undefined);
  let [lo, hi] = domain ?? [Math.min(...values), Math.max(...values)];
  if (lo === hi) { lo -= 1; hi += 1; }
  const x = (i: number) => (data.length === 1 ? 50 : (i / (data.length - 1)) * 100);
  const y = (v: number) => 94 - ((v - lo) / (hi - lo)) * 88;
  const path = (key: "injured" | "uninjured") =>
    data.map((d, i) => (d[key] === undefined ? null : `${x(i)},${y(d[key]!)}`)).filter(Boolean).join(" ");
  const first = data[0];
  const last = data[data.length - 1];
  const show = (v?: number) => (v === undefined ? "" : `${Number.isInteger(v) ? v : v.toFixed(1)}${unit}`);
  return (
    <figure role="img" aria-label={`${label}: ${show(first.injured)} on ${first.date}, ${show(last.injured)} on ${last.date}`}>
      <div className="relative h-32">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <polyline points={path("uninjured")} fill="none" stroke="var(--muted)" strokeWidth="2" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
          <polyline points={path("injured")} fill="none" stroke="var(--field)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {last.injured !== undefined ? (
          <span className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-field ring-4 ring-paper" style={{ left: `${x(data.length - 1)}%`, top: `${y(last.injured)}%` }} />
        ) : null}
      </div>
      <figcaption className="mt-3 flex justify-between text-sm text-muted">
        {data.length > 1 ? <span>{first.date}, <b className="text-ink">{show(first.injured)}</b></span> : <span />}
        <span>{last.date}, <b className="text-ink">{show(last.injured)}</b></span>
      </figcaption>
    </figure>
  );
}
