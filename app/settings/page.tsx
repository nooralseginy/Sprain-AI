"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
import { getProtocol } from "@/lib/protocols";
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

  return (
    <div className="space-y-5">
      <header>
        <Link
          href="/"
          className="text-xs uppercase tracking-wider text-ink/50 hover:text-ink"
        >
          ← Home
        </Link>
        <h1 className="mt-1 text-2xl font-semibold">Settings</h1>
      </header>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-sm font-semibold">Profile</h2>
        <label className="mt-3 block">
          <span className="text-xs text-ink/60">Injury type</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as InjuryType)}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-bone px-3 py-2.5 text-base"
          >
            <option value="lateral">Lateral ankle sprain</option>
            <option value="highAnkle">High ankle sprain (syndesmotic)</option>
            <option value="postSurgical">Post-surgical / fracture</option>
          </select>
        </label>
        <label className="mt-3 block">
          <span className="text-xs text-ink/60">Injury date</span>
          <input
            type="date"
            value={date}
            max={todayISO()}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-bone px-3 py-2.5 text-base"
          />
          <span className="mt-1 block text-xs text-ink/50">
            That's week {week} of recovery.
          </span>
        </label>
        <div className="mt-3">
          <span className="text-xs text-ink/60">Injured side</span>
          <div className="mt-1 grid grid-cols-2 gap-2">
            <button
              onClick={() => setSide("L")}
              className={
                "rounded-xl border-2 px-4 py-2.5 text-sm font-medium " +
                (side === "L"
                  ? "border-mint-500 bg-mint-50"
                  : "border-ink/10")
              }
            >
              Left
            </button>
            <button
              onClick={() => setSide("R")}
              className={
                "rounded-xl border-2 px-4 py-2.5 text-sm font-medium " +
                (side === "R"
                  ? "border-mint-500 bg-mint-50"
                  : "border-ink/10")
              }
            >
              Right
            </button>
          </div>
        </div>
        <button
          onClick={saveProfile}
          className="mt-5 w-full rounded-xl bg-mint-500 px-4 py-3 text-sm font-semibold text-white"
        >
          Save profile
        </button>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-sm font-semibold">Phase override</h2>
        <p className="mt-1 text-xs text-ink/50">
          Normally the app picks your phase by date. You can lock to a specific
          phase here if your clinician told you to hold or advance.
        </p>
        <div className="mt-3 space-y-2">
          <button
            onClick={() => applyPhase(null)}
            className={
              "w-full rounded-xl border-2 px-3 py-2 text-left text-sm " +
              (phaseIndex === null
                ? "border-mint-500 bg-mint-50"
                : "border-ink/10")
            }
          >
            <div className="font-medium">Auto (by date)</div>
            <div className="text-xs text-ink/60">
              Use the date math to pick the phase.
            </div>
          </button>
          {protocol.phases.map((p) => (
            <button
              key={p.index}
              onClick={() => applyPhase(p.index)}
              className={
                "w-full rounded-xl border-2 px-3 py-2 text-left text-sm " +
                (phaseIndex === p.index
                  ? "border-mint-500 bg-mint-50"
                  : "border-ink/10")
              }
            >
              <div className="font-medium">{p.name}</div>
              <div className="text-xs text-ink/60">
                Weeks {p.weekStart}–{p.weekEnd}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-sm font-semibold">Data</h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            onClick={doExport}
            className="rounded-xl border border-ink/10 px-3 py-2.5 text-sm font-medium"
          >
            Export JSON
          </button>
          <button
            onClick={() => setConfirmWipe(true)}
            className="rounded-xl border border-coral-400/40 bg-coral-400/10 px-3 py-2.5 text-sm font-medium text-coral-600"
          >
            Wipe data
          </button>
        </div>
        {confirmWipe ? (
          <div className="mt-3 rounded-xl border border-coral-400/40 bg-coral-400/5 p-3">
            <p className="text-sm">
              Delete profile, logs, tests, photos? This can't be undone.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                onClick={doWipe}
                className="flex-1 rounded-lg bg-coral-500 px-3 py-2 text-sm font-medium text-white"
              >
                Yes, delete
              </button>
              <button
                onClick={() => setConfirmWipe(false)}
                className="flex-1 rounded-lg border border-ink/10 px-3 py-2 text-sm font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-sm font-semibold">Sources</h2>
        <ul className="mt-3 space-y-2 text-xs">
          {Object.values(sources).map((s) => (
            <li key={s.id}>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="text-ink/70 underline-offset-2 hover:underline"
              >
                {s.authors} ({s.year}) — {s.title}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
