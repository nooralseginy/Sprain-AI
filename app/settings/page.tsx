"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearProfile,
  exportAll,
  getPhaseOverride,
  getProfile,
  setPhaseOverride,
  setProfile,
  wipeAll,
  wipePhotos,
} from "@/lib/storage";
import Screen, { Loading } from "@/components/Screen";
import { phaseTitle } from "@/lib/format";
import { getPhaseByWeek, getProtocol } from "@/lib/protocols";
import type { InjuryType } from "@/lib/protocols/types";
import { todayISO, weeksSince } from "@/lib/date";
import { sources } from "@/lib/protocols/sources";

export default function SettingsPage() {
  const router = useRouter();
  const [type, setType] = useState<InjuryType>("lateral");
  const [date, setDate] = useState<string>(todayISO());
  const [side, setSide] = useState<"L" | "R">("R");
  const [phaseIndex, setPhaseIndex] = useState<number | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = getProfile();
    if (!p) {
      router.replace("/onboarding");
      return;
    }
    setType(p.injuryType);
    setDate(p.injuryDate);
    setSide(p.injuredSide);
    const ov = getPhaseOverride();
    setPhaseIndex(ov ? ov.phaseIndex : null);
    setLoaded(true);
  }, [router]);

  const protocol = getProtocol(type);
  const week = weeksSince(date);

  function saveProfile() {
    const existing = getProfile();
    if (!existing) return;
    setProfile({
      ...existing,
      injuryType: type,
      injuryDate: date,
      injuredSide: side,
    });
    setSaved(true);
  }

  function applyPhase(idx: number | null) {
    setPhaseIndex(idx);
    if (idx === null) {
      setPhaseOverride(null);
    } else {
      setPhaseOverride({ phaseIndex: idx, setAt: new Date().toISOString() });
    }
  }

  function doExport() {
    const blob = new Blob([exportAll()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sprain-export-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function doWipe() {
    wipeAll();
    await wipePhotos();
    clearProfile();
    router.replace("/onboarding");
  }

  if (!loaded) return <Loading />;

  const pick = (on: boolean) => `min-h-[54px] rounded-2xl px-4 text-left font-semibold transition ${on ? "bg-field text-onfield" : "bg-sunk"}`;

  return (
    <Screen
      phase={phaseIndex ?? getPhaseByWeek(protocol, week).index}
      back={{ href: "/", label: "Today" }}
      field={<h1 className="mt-6 text-[clamp(3.25rem,16vw,6rem)] font-bold leading-[.9] tracking-[-0.06em]">Settings</h1>}
    >
      <section>
        <h2 className="h-section">Your injury</h2>
        <label className="mt-4 block">
          <span className="text-[15px] text-muted">Type</span>
          <select value={type} onChange={(e) => { setType(e.target.value as InjuryType); setSaved(false); }} className="input mt-1.5">
            <option value="lateral">Rolled ankle (lateral)</option>
            <option value="highAnkle">High ankle sprain (syndesmotic)</option>
            <option value="postSurgical">Surgery or fracture</option>
          </select>
        </label>
        <label className="mt-4 block">
          <span className="text-[15px] text-muted">Date, now week {week}</span>
          <input type="date" value={date} max={todayISO()} onChange={(e) => { if (e.target.value) setDate(e.target.value); setSaved(false); }} className="input mt-1.5" />
        </label>
        <div className="mt-4 grid grid-cols-2 gap-3" role="group" aria-label="Injured side">
          {(["L", "R"] as const).map((s) => (
            <button key={s} aria-pressed={side === s} onClick={() => { setSide(s); setSaved(false); }} className={pick(side === s)}>{s === "L" ? "Left" : "Right"}</button>
          ))}
        </div>
        <button onClick={saveProfile} disabled={saved} className="btn btn-main mt-6">{saved ? "Saved" : "Save changes"}</button>
      </section>

      <section className="mt-12">
        <h2 className="h-section">Phase</h2>
        <p className="mt-1 leading-relaxed text-muted">Your phase follows your injury date. Choose one here if your clinician told you to hold or move on.</p>
        <div className="mt-4 grid gap-2">
          <button aria-pressed={phaseIndex === null} onClick={() => applyPhase(null)} className={pick(phaseIndex === null)}>Follow my injury date</button>
          {protocol.phases.map((p) => (
            <button key={p.index} aria-pressed={phaseIndex === p.index} onClick={() => applyPhase(p.index)} className={`${pick(phaseIndex === p.index)} flex items-center justify-between gap-4 py-3`}>
              {phaseTitle(p)}
              <span className="flex-none text-[15px] font-normal">Weeks {p.weekStart}–{p.weekEnd}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="h-section">Your data</h2>
        <p className="mt-1 leading-relaxed text-muted">Everything is stored in this browser only.</p>
        {confirmWipe ? (
          <div className="mt-4">
            <p className="font-semibold">Delete your profile, check-ins, tests and photos? This can’t be undone.</p>
            <div className="mt-4 flex gap-3">
              <button onClick={() => setConfirmWipe(false)} className="btn btn-quiet">Keep it</button>
              <button onClick={doWipe} className="btn bg-alert text-paper">Delete all</button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex gap-3">
            <button onClick={doExport} className="btn btn-quiet">Export</button>
            <button onClick={() => setConfirmWipe(true)} className="btn btn-quiet text-alert">Delete all</button>
          </div>
        )}
      </section>

      <details className="mt-12">
        <summary className="h-section cursor-pointer">Research behind the plans</summary>
        <ul className="mt-4 space-y-4 leading-snug">
          {Object.values(sources).map((s) => (
            <li key={s.id}><a href={s.url} target="_blank" rel="noreferrer" className="link">{s.title}</a><span className="block text-[15px] text-muted">{s.authors} ({s.year})</span></li>
          ))}
        </ul>
      </details>
    </Screen>
  );
}
