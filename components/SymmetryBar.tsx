"use client";

import { num } from "@/lib/format";

export default function SymmetryBar({ injured, uninjured, unit }: { injured: number; uninjured: number; unit: string }) {
  if (!isFinite(injured) || !isFinite(uninjured) || uninjured === 0) return null;
  const max = Math.max(injured, uninjured);
  return (
    <div className="space-y-4">
      {[["Injured", injured, "bg-field"], ["Other side", uninjured, "bg-muted"]].map(([label, value, color]) => (
        <div key={label as string}>
          <div className="flex justify-between text-[15px]">
            <span className="text-muted">{label}</span>
            <span className="font-semibold tabular-nums">{num(value as number)} {unit}</span>
          </div>
          <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-sunk">
            <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${Math.max(2, ((value as number) / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
