import type { Exercise, Phase } from "./protocols/types";

const plainTitles: Record<string, string> = {
  "NWB (Splint / Boot)": "Non-weight-bearing (splint or boot)",
  "PWB → FWB in Boot": "Partial to full weight-bearing in boot",
  "Functional / RTS Prep": "Functional, preparing for sport",
};
const plainLabels: Record<string, string> = {
  NWB: "No weight",
  "PWB→FWB": "In boot",
  RTS: "Sport",
};

/** "Phase 2 — Subacute (LOVE)" reads as "Subacute" on screen. */
export function phaseTitle(phase: Phase): string {
  const title = phase.name.replace(/^Phase \d+ — /, "").replace(/ \((PEACE|LOVE)\)$/, "");
  return plainTitles[title] ?? title;
}

export function phaseLabel(phase: Phase): string {
  return plainLabels[phase.shortName] ?? phase.shortName;
}

export function num(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export function withUnit(n: number, unit: string): string {
  return unit === "%" || unit.startsWith("/") ? num(n) + unit : `${num(n)} ${unit}`;
}

export function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function hold(seconds: number): string {
  return seconds >= 60 ? `${num(seconds / 60)} min` : `${seconds} sec`;
}

export function dose(e: Exercise): string {
  const bits: string[] = [];
  if (e.sets && e.reps) bits.push(`${e.sets} × ${e.reps}`);
  else if (e.sets) bits.push(`${e.sets} ${e.sets === 1 ? "set" : "sets"}`);
  if (e.holdSeconds) bits.push(`${hold(e.holdSeconds)}${e.sets ? " hold" : ""}`);
  if ((e.frequencyPerDay ?? 1) > 1) bits.push(`${e.frequencyPerDay} times a day`);
  return bits.join(", ") || "As tolerated";
}
