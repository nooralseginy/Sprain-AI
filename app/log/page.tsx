"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getProfile,
  getDailyLogs,
  getTodayDailyLog,
  upsertDailyLog,
  savePhoto,
  deletePhoto,
  getPhaseOverride,
} from "@/lib/storage";
import { getProtocol, getPhaseByIndex, getPhaseByWeek } from "@/lib/protocols";
import { daysSince, todayISO, weeksSince } from "@/lib/date";
import PhotoThumb from "@/components/PhotoThumb";
import AnalyzePhotoButton from "@/components/AnalyzePhotoButton";
import PhotoAnalysisCard from "@/components/PhotoAnalysisCard";
import type { PhotoAnalysis, PhotoAnalysisContext } from "@/lib/ai/schema";

export default function LogPage() {
  const router = useRouter();
  const [today] = useState(todayISO());
  const [pain, setPain] = useState(0);
  const [swelling, setSwelling] = useState(0);
  const [notes, setNotes] = useState("");
  const [photoId, setPhotoId] = useState<string | undefined>(undefined);
  const [aiAnalysis, setAiAnalysis] = useState<PhotoAnalysis | undefined>(
    undefined,
  );
  const [aiAnalysisAt, setAiAnalysisAt] = useState<string | undefined>(
    undefined,
  );
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!getProfile()) {
      router.replace("/onboarding");
      return;
    }
    const existing = getTodayDailyLog(today);
    if (existing) {
      setPain(existing.pain);
      setSwelling(existing.swelling);
      setNotes(existing.notes);
      setPhotoId(existing.photoId);
      setAiAnalysis(existing.aiAnalysis);
      setAiAnalysisAt(existing.aiAnalysisAt);
    }
  }, [router, today]);

  const analysisContext = useMemo<PhotoAnalysisContext | null>(() => {
    if (typeof window === "undefined") return null;
    const profile = getProfile();
    if (!profile) return null;
    const protocol = getProtocol(profile.injuryType);
    const week = weeksSince(profile.injuryDate);
    const override = getPhaseOverride();
    const phase = override
      ? getPhaseByIndex(protocol, override.phaseIndex)
      : getPhaseByWeek(protocol, week);
    const priorPhoto = priorPhotoFromLogs(today);
    return {
      injuryType: profile.injuryType,
      injuryDate: profile.injuryDate,
      weeksSinceInjury: week,
      phaseName: phase.name,
      injuredSide: profile.injuredSide,
      latestPain: pain,
      latestSwellingSelfRating: swelling,
      hasPriorPhoto: priorPhoto !== null,
      priorPhotoDaysAgo: priorPhoto?.daysAgo,
    };
  }, [today, pain, swelling, photoId]);

  const priorPhotoId = useMemo(() => {
    if (typeof window === "undefined") return undefined;
    return priorPhotoFromLogs(today)?.photoId;
  }, [today, photoId]);

  async function onPick(file: File | null) {
    if (!file) return;
    setSaving(true);
    try {
      if (photoId) await deletePhoto(photoId);
      const newId = await savePhoto(file);
      setPhotoId(newId);
      setAiAnalysis(undefined);
      setAiAnalysisAt(undefined);
    } finally {
      setSaving(false);
    }
  }

  function save() {
    upsertDailyLog({
      date: today,
      pain,
      swelling,
      notes: notes.trim(),
      photoId,
      aiAnalysis,
      aiAnalysisAt,
    });
    setSavedAt(new Date().toLocaleTimeString());
  }

  function handleAnalysis(analysis: PhotoAnalysis) {
    const now = new Date().toISOString();
    setAiAnalysis(analysis);
    setAiAnalysisAt(now);
    upsertDailyLog({
      date: today,
      pain,
      swelling,
      notes: notes.trim(),
      photoId,
      aiAnalysis: analysis,
      aiAnalysisAt: now,
    });
  }

  return (
    <div className="space-y-5">
      <header>
        <Link
          href="/"
          className="text-xs uppercase tracking-wider text-ink/50 hover:text-ink"
        >
          ← Home
        </Link>
        <h1 className="mt-1 text-2xl font-semibold">Daily log</h1>
        <p className="text-sm text-ink/60">
          One-minute check-in. Photo, pain, swelling, notes.
        </p>
      </header>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <SliderRow
          label="Pain right now"
          value={pain}
          onChange={setPain}
          hintLow="none"
          hintHigh="worst"
        />
        <SliderRow
          label="Swelling (subjective)"
          value={swelling}
          onChange={setSwelling}
          hintLow="none"
          hintHigh="balloon"
        />
        <p className="mt-2 text-xs text-ink/50">
          Tip: use the figure-of-8 girth test on the self-test page for an
          objective swelling measurement (cm).
        </p>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-ink/80">Photo</h2>
          {photoId ? (
            <button
              onClick={async () => {
                if (photoId) await deletePhoto(photoId);
                setPhotoId(undefined);
              }}
              className="text-xs text-coral-500 underline"
            >
              Remove
            </button>
          ) : null}
        </div>
        <p className="mt-1 text-xs text-ink/50">
          Same angle each day = best comparison. Stored only in your browser.
        </p>
        <div className="mt-3">
          {photoId ? (
            <PhotoThumb id={photoId} className="aspect-square w-full" />
          ) : (
            <label className="flex aspect-square w-full cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-ink/15 text-ink/40 hover:border-mint-400 hover:text-mint-600">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) =>
                  onPick(e.target.files ? e.target.files[0] : null)
                }
              />
              <div className="text-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="mx-auto h-8 w-8"
                >
                  <path d="M3 7a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                <div className="mt-2 text-sm">
                  {saving ? "Saving…" : "Tap to take/upload photo"}
                </div>
              </div>
            </label>
          )}
        </div>
        {photoId && analysisContext ? (
          <div className="mt-4 space-y-3">
            <AnalyzePhotoButton
              photoId={photoId}
              priorPhotoId={priorPhotoId}
              context={analysisContext}
              existing={aiAnalysis}
              onResult={handleAnalysis}
            />
            {aiAnalysis ? (
              <PhotoAnalysisCard
                analysis={aiAnalysis}
                generatedAt={aiAnalysisAt}
              />
            ) : null}
          </div>
        ) : null}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <label className="block">
          <span className="text-sm font-semibold text-ink/80">Notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Slept poorly, felt stiff this morning…"
            className="mt-2 w-full rounded-xl border border-ink/10 bg-bone px-3 py-2.5 text-sm focus:border-mint-500 focus:outline-none"
          />
        </label>
      </section>

      <button
        onClick={save}
        className="w-full rounded-xl bg-mint-500 px-4 py-3 text-base font-semibold text-white shadow-soft hover:bg-mint-600"
      >
        Save today's log
      </button>
      {savedAt ? (
        <div className="text-center text-sm text-mint-700">
          Saved at {savedAt}
        </div>
      ) : null}
    </div>
  );
}

function priorPhotoFromLogs(
  today: string,
): { photoId: string; daysAgo: number } | null {
  const logs = getDailyLogs();
  const earlier = logs
    .filter((l) => l.date < today && l.photoId)
    .sort((a, b) => b.date.localeCompare(a.date));
  const prior = earlier[0];
  if (!prior || !prior.photoId) return null;
  return { photoId: prior.photoId, daysAgo: daysSince(prior.date) };
}

function SliderRow({
  label,
  value,
  onChange,
  hintLow,
  hintHigh,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  hintLow: string;
  hintHigh: string;
}) {
  return (
    <div className="py-2">
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-ink/70">{label}</span>
        <span className="text-2xl font-semibold tabular-nums">
          {value}
          <span className="text-sm text-ink/50">/10</span>
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={10}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full"
      />
      <div className="flex justify-between text-[10px] text-ink/40">
        <span>{hintLow}</span>
        <span>{hintHigh}</span>
      </div>
    </div>
  );
}
