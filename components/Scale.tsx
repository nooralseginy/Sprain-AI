"use client";

/** Tap a number from 0 to 10. Nothing is chosen until you tap. */
export default function Scale({ label, value, onChange, low, high }: { label: string; value: number | null; onChange: (v: number) => void; low: string; high: string }) {
  return (
    <fieldset>
      <legend className="flex w-full items-baseline justify-between">
        <span className="h-section">{label}</span>
        <span className="text-5xl font-bold tabular-nums tracking-[-0.05em]">{value ?? "–"}</span>
      </legend>
      <div className="mt-3 flex gap-1">
        {Array.from({ length: 11 }, (_, v) => (
          <button key={v} type="button" aria-pressed={value === v} aria-label={`${v} out of 10`} onClick={() => onChange(v)} className={`h-14 min-w-0 flex-1 rounded-lg text-[15px] font-semibold tabular-nums transition ${value !== null && v <= value ? "bg-field text-onfield" : "bg-sunk text-muted"}`}>
            {v}
          </button>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-sm text-muted"><span>{low}</span><span>{high}</span></div>
    </fieldset>
  );
}
