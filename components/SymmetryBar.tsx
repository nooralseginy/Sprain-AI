"use client";

import clsx from "clsx";

export default function SymmetryBar({
  injured,
  uninjured,
  unit,
  higherIsBetter,
}: {
  injured: number;
  uninjured: number;
  unit: string;
  higherIsBetter: boolean;
}) {
  if (!isFinite(injured) || !isFinite(uninjured) || uninjured === 0) {
    return null;
  }
  const max = Math.max(injured, uninjured) * 1.05;
  const injPct = (injured / max) * 100;
  const uninjPct = (uninjured / max) * 100;
  const lsi = higherIsBetter ? injured / uninjured : uninjured / injured;
  const lsiPct = Math.min(120, Math.round(lsi * 100));
  const tone =
    lsi >= 0.95
      ? "text-mint-600"
      : lsi >= 0.85
        ? "text-amber-500"
        : "text-coral-500";
  return (
    <div className="space-y-2 text-sm">
      <Row
        label="Injured"
        value={`${formatNum(injured)} ${unit}`}
        widthPct={injPct}
        color="bg-coral-400"
      />
      <Row
        label="Uninjured"
        value={`${formatNum(uninjured)} ${unit}`}
        widthPct={uninjPct}
        color="bg-mint-500"
      />
      <div className={clsx("pt-1 text-xs font-medium", tone)}>
        Limb symmetry: {lsiPct}%
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  widthPct,
  color,
}: {
  label: string;
  value: string;
  widthPct: number;
  color: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-xs text-ink/60">
        <span>{label}</span>
        <span className="tabular-nums">{value}</span>
      </div>
      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-ink/5">
        <div
          className={`h-full rounded-full ${color} transition-all`}
          style={{ width: `${Math.max(2, Math.min(100, widthPct))}%` }}
        />
      </div>
    </div>
  );
}

function formatNum(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(1);
}
