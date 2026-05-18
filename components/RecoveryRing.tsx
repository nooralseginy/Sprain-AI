"use client";

import clsx from "clsx";

export default function RecoveryRing({
  value,
  size = 168,
  label = "Recovery",
  sub,
}: {
  value: number;
  size?: number;
  label?: string;
  sub?: string;
}) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const dash = (safe / 100) * circ;
  const color =
    safe >= 80
      ? "text-mint-500"
      : safe >= 55
        ? "text-amber-500"
        : "text-coral-500";
  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-ink/10"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          className={clsx(color, "transition-[stroke-dasharray] duration-700")}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ - dash}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="text-4xl font-semibold tabular-nums">{safe}</div>
        <div className="text-xs uppercase tracking-wider text-ink/50">
          {label}
        </div>
        {sub ? <div className="mt-1 text-xs text-ink/60">{sub}</div> : null}
      </div>
    </div>
  );
}
