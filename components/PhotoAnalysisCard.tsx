"use client";

import clsx from "clsx";
import type { PhotoAnalysis } from "@/lib/ai/schema";

const BRUISING_LABEL: Record<PhotoAnalysis["bruisingStage"], string> = {
  none: "No bruising",
  acute_red: "Acute (red/dusky)",
  purple_blue: "Purple / blue",
  yellow_green: "Yellow / green (resorbing)",
  resolved: "Resolved",
};

const BRUISING_TONE: Record<PhotoAnalysis["bruisingStage"], string> = {
  none: "bg-mint-100 text-mint-700",
  acute_red: "bg-coral-400/20 text-coral-600",
  purple_blue: "bg-indigo-100 text-indigo-700",
  yellow_green: "bg-amber-400/20 text-amber-600",
  resolved: "bg-mint-100 text-mint-700",
};

const REDNESS_TONE: Record<PhotoAnalysis["redness"], string> = {
  none: "bg-mint-100 text-mint-700",
  mild: "bg-amber-400/15 text-amber-500",
  moderate: "bg-amber-400/25 text-amber-600",
  concerning: "bg-coral-400/20 text-coral-600",
};

const CONFIDENCE_TONE: Record<PhotoAnalysis["confidence"], string> = {
  high: "bg-mint-100 text-mint-700",
  medium: "bg-amber-400/15 text-amber-600",
  low: "bg-ink/10 text-ink/60",
};

export default function PhotoAnalysisCard({
  analysis,
  generatedAt,
}: {
  analysis: PhotoAnalysis;
  generatedAt?: string;
}) {
  return (
    <div className="rounded-2xl border border-mint-400/30 bg-mint-50/40 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <SparkleIcon className="h-3.5 w-3.5 text-mint-600" />
          <span className="text-xs font-semibold uppercase tracking-wider text-mint-700">
            AI observation
          </span>
        </div>
        <span
          className={clsx(
            "rounded-full px-2 py-0.5 text-[10px] font-medium",
            CONFIDENCE_TONE[analysis.confidence],
          )}
        >
          {analysis.confidence} confidence
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <Cell
          label="Swelling (visible)"
          value={
            <span className="text-base font-semibold tabular-nums">
              {analysis.swellingObserved}
              <span className="text-xs font-normal text-ink/50">/10</span>
            </span>
          }
        />
        <Cell
          label="Redness"
          value={
            <span
              className={clsx(
                "inline-block rounded-full px-2 py-0.5 text-[11px] font-medium capitalize",
                REDNESS_TONE[analysis.redness],
              )}
            >
              {analysis.redness}
            </span>
          }
        />
        <Cell
          label="Bruising stage"
          value={
            <span
              className={clsx(
                "inline-block rounded-full px-2 py-0.5 text-[11px] font-medium",
                BRUISING_TONE[analysis.bruisingStage],
              )}
            >
              {BRUISING_LABEL[analysis.bruisingStage]}
            </span>
          }
          full
        />
      </div>

      <Block label="Swelling" body={analysis.swellingDescription} />
      <Block label="Bruising" body={analysis.bruisingDescription} />
      {analysis.asymmetry ? (
        <Block label="Asymmetry" body={analysis.asymmetry} />
      ) : null}

      {analysis.notableFindings.length > 0 ? (
        <ListBlock
          label="Notable findings"
          items={analysis.notableFindings}
          tone="warn"
        />
      ) : null}

      {analysis.reassuringSigns.length > 0 ? (
        <ListBlock
          label="Reassuring signs"
          items={analysis.reassuringSigns}
          tone="ok"
        />
      ) : null}

      {analysis.comparisonToPrior ? (
        <Block
          label="vs. prior photo"
          body={analysis.comparisonToPrior}
        />
      ) : null}

      <p className="mt-4 text-[10px] leading-snug text-ink/50">
        {analysis.disclaimer}
        {generatedAt ? (
          <span className="ml-1 text-ink/40">
            · {new Date(generatedAt).toLocaleString()}
          </span>
        ) : null}
      </p>
    </div>
  );
}

function Cell({
  label,
  value,
  full,
}: {
  label: string;
  value: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div
      className={clsx(
        "rounded-xl bg-white/70 px-3 py-2",
        full ? "col-span-2" : "",
      )}
    >
      <div className="text-[10px] uppercase tracking-wider text-ink/50">
        {label}
      </div>
      <div className="mt-0.5">{value}</div>
    </div>
  );
}

function Block({ label, body }: { label: string; body: string }) {
  return (
    <div className="mt-3">
      <div className="text-[10px] uppercase tracking-wider text-ink/50">
        {label}
      </div>
      <p className="mt-0.5 text-sm leading-snug text-ink/80">{body}</p>
    </div>
  );
}

function ListBlock({
  label,
  items,
  tone,
}: {
  label: string;
  items: string[];
  tone: "ok" | "warn";
}) {
  return (
    <div className="mt-3">
      <div className="text-[10px] uppercase tracking-wider text-ink/50">
        {label}
      </div>
      <ul className="mt-1 space-y-1">
        {items.map((item, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-sm leading-snug text-ink/80"
          >
            <span
              className={clsx(
                "mt-1.5 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full",
                tone === "ok" ? "bg-mint-500" : "bg-amber-500",
              )}
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
    >
      <path
        d="M12 3v3M12 18v3M5 12H2M22 12h-3M6.3 6.3 4.2 4.2M19.8 19.8l-2.1-2.1M6.3 17.7l-2.1 2.1M19.8 4.2l-2.1 2.1"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
