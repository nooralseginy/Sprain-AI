"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import PhotoThumb from "@/components/PhotoThumb";
import Scale from "@/components/Scale";
import Screen, { Loading } from "@/components/Screen";
import { deletePhoto, getTodayDailyLog, savePhoto, upsertDailyLog } from "@/lib/storage";
import { useRecovery } from "@/lib/useRecovery";

export default function LogPage() {
  const router = useRouter();
  const { data } = useRecovery();
  const [pain, setPain] = useState<number | null>(null);
  const [swelling, setSwelling] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [photoId, setPhotoId] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const saved = useRef<string | undefined>(undefined);
  const today = data?.today;

  useEffect(() => {
    const log = today ? getTodayDailyLog(today) : null;
    if (!log) return;
    setPain(log.pain);
    setSwelling(log.swelling);
    setNotes(log.notes);
    setPhotoId(log.photoId);
    saved.current = log.photoId;
  }, [today]);

  if (!data) return <Loading />;

  // The saved photo is only deleted once its replacement is saved.
  async function change(file?: File) {
    setSaving(true);
    setError(false);
    try {
      const next = file ? await savePhoto(file) : undefined;
      if (photoId && photoId !== saved.current) await deletePhoto(photoId);
      setPhotoId(next);
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  }

  async function save() {
    if (pain === null || swelling === null) return;
    upsertDailyLog({ date: data!.today, pain, swelling, notes: notes.trim(), photoId });
    if (saved.current && saved.current !== photoId) await deletePhoto(saved.current);
    router.push("/");
  }

  return (
    <Screen
      phase={data.phase.index}
      back={{ href: "/", label: "Today" }}
      field={<h1 className="mt-6 text-[clamp(3rem,14vw,5rem)] font-bold leading-[.95] tracking-[-0.055em]">How is it today?</h1>}
    >
      <div className="space-y-10">
        <Scale label="Pain" value={pain} onChange={setPain} low="None" high="Worst" />
        <Scale label="Swelling" value={swelling} onChange={setSwelling} low="None" high="Very swollen" />

        <section>
          <h2 className="h-section">Photo</h2>
          <p className="mt-1 text-muted">Use the same angle each day. Photos stay in this browser.</p>
          {photoId ? <PhotoThumb id={photoId} className="mt-4 aspect-[4/3] w-full" /> : null}
          <div className="mt-4 flex gap-3">
            <label className="btn btn-quiet cursor-pointer focus-within:outline focus-within:outline-2">
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) change(f); }} />
              {saving ? "Saving…" : photoId ? "Replace" : "Take a photo"}
            </label>
            {photoId ? <button onClick={() => change()} className="btn btn-quiet text-alert">Remove</button> : null}
          </div>
          {error ? <p className="mt-3 text-alert">That photo couldn’t be saved. Try again.</p> : null}
        </section>

        <label className="block">
          <span className="h-section">Notes</span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Stiff this morning, better after walking" className="input mt-3 placeholder:text-muted" />
        </label>

        <div>
          <button onClick={save} disabled={pain === null || swelling === null || saving} className="btn btn-main">Save check-in</button>
          {pain === null || swelling === null ? <p className="mt-3 text-center text-muted">Choose a number for pain and swelling to save.</p> : null}
        </div>
      </div>
    </Screen>
  );
}
