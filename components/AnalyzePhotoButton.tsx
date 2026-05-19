"use client";

import { useEffect, useState } from "react";
import { analyzePhoto, getAiStatus } from "@/lib/ai/client";
import type { PhotoAnalysisContext, PhotoAnalysis } from "@/lib/ai/schema";
import { loadPhoto } from "@/lib/storage";

type Props = {
  photoId: string;
  priorPhotoId?: string;
  context: PhotoAnalysisContext;
  existing?: PhotoAnalysis;
  onResult: (analysis: PhotoAnalysis) => void;
};

type LoadState = "idle" | "loading" | "ok" | "error";

export default function AnalyzePhotoButton({
  photoId,
  priorPhotoId,
  context,
  existing,
  onResult,
}: Props) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [state, setState] = useState<LoadState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [retryable, setRetryable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getAiStatus().then((s) => {
      if (!cancelled) setEnabled(s.enabled);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (enabled === null) return null;
  if (!enabled) return null;

  async function runAnalysis() {
    setState("loading");
    setError(null);
    setRetryable(false);
    try {
      const blob = await loadPhoto(photoId);
      if (!blob) {
        setError("Photo not found locally.");
        setRetryable(false);
        setState("error");
        return;
      }
      const priorBlob = priorPhotoId ? await loadPhoto(priorPhotoId) : null;
      const res = await analyzePhoto(blob, context, priorBlob);
      if (res.ok) {
        onResult(res.analysis);
        setState("ok");
      } else {
        setError(res.error);
        setRetryable(res.retryable);
        setState("error");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
      setRetryable(true);
      setState("error");
    }
  }

  const label = existing ? "Re-analyze with AI" : "Analyze with AI";

  return (
    <div className="space-y-2">
      <button
        onClick={runAnalysis}
        disabled={state === "loading"}
        className={
          "flex w-full items-center justify-center gap-2 rounded-xl border-2 border-mint-500 px-4 py-2.5 text-sm font-semibold text-mint-700 transition " +
          (state === "loading"
            ? "cursor-wait opacity-60"
            : "hover:bg-mint-500 hover:text-white")
        }
      >
        {state === "loading" ? (
          <Spinner />
        ) : (
          <SparkleIcon className="h-4 w-4" />
        )}
        {state === "loading" ? "Analyzing…" : label}
      </button>
      <p className="text-[11px] leading-snug text-ink/50">
        Tapping sends a downsized copy of this photo
        {priorPhotoId ? " and your most recent prior photo" : ""} to Anthropic
        for analysis. No diagnosis is provided. Photos otherwise stay on this
        device.
      </p>
      {state === "error" && error ? (
        <div className="rounded-xl border border-coral-400/30 bg-coral-400/5 px-3 py-2 text-xs text-coral-600">
          {error}
          {retryable ? " — you can try again." : ""}
        </div>
      ) : null}
    </div>
  );
}

function Spinner() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin">
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeWidth="3"
      />
      <path
        d="M21 12a9 9 0 0 1-9 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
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
