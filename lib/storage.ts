"use client";

import { openDB, type IDBPDatabase } from "idb";
import type { InjuryType } from "./protocols/types";
import type { PhotoAnalysis } from "./ai/schema";

export type Profile = {
  injuryType: InjuryType;
  injuryDate: string; // ISO
  injuredSide: "L" | "R";
  createdAt: string;
  ottawaCleared: boolean;
};

export type DailyLog = {
  date: string;
  pain: number; // 0–10
  swelling: number; // 0–10 (subjective)
  notes: string;
  photoId?: string;
  aiAnalysis?: PhotoAnalysis;
  aiAnalysisAt?: string;
};

export type TestResult = {
  id: string; // uuid
  date: string;
  testId: string;
  injured: number;
  uninjured?: number;
  pass: boolean;
  notes?: string;
};

export type ExerciseLog = {
  date: string;
  exerciseId: string;
  done: boolean;
};

export type PhaseOverride = {
  phaseIndex: number;
  setAt: string;
} | null;

const PROFILE_KEY = "sprain.profile";
const DAILY_KEY = "sprain.daily";
const TESTS_KEY = "sprain.tests";
const EXERCISES_KEY = "sprain.exercises";
const PHASE_OVERRIDE_KEY = "sprain.phaseOverride";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function read<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getProfile(): Profile | null {
  return read<Profile | null>(PROFILE_KEY, null);
}

export function setProfile(p: Profile): void {
  write(PROFILE_KEY, p);
}

export function clearProfile(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(PROFILE_KEY);
}

export function getDailyLogs(): DailyLog[] {
  return read<DailyLog[]>(DAILY_KEY, []);
}

export function upsertDailyLog(log: DailyLog): void {
  const all = getDailyLogs().filter((l) => l.date !== log.date);
  all.push(log);
  all.sort((a, b) => a.date.localeCompare(b.date));
  write(DAILY_KEY, all);
}

export function getTodayDailyLog(date: string): DailyLog | null {
  return getDailyLogs().find((l) => l.date === date) ?? null;
}

export function getTestResults(): TestResult[] {
  return read<TestResult[]>(TESTS_KEY, []);
}

export function addTestResult(r: TestResult): void {
  const all = getTestResults();
  all.push(r);
  all.sort((a, b) => a.date.localeCompare(b.date));
  write(TESTS_KEY, all);
}

export function getExerciseLogs(): ExerciseLog[] {
  return read<ExerciseLog[]>(EXERCISES_KEY, []);
}

export function setExerciseDone(
  date: string,
  exerciseId: string,
  done: boolean,
): void {
  const all = getExerciseLogs().filter(
    (e) => !(e.date === date && e.exerciseId === exerciseId),
  );
  all.push({ date, exerciseId, done });
  write(EXERCISES_KEY, all);
}

export function isExerciseDone(date: string, exerciseId: string): boolean {
  return getExerciseLogs().some(
    (e) => e.date === date && e.exerciseId === exerciseId && e.done,
  );
}

export function getPhaseOverride(): PhaseOverride {
  return read<PhaseOverride>(PHASE_OVERRIDE_KEY, null);
}

export function setPhaseOverride(p: PhaseOverride): void {
  write(PHASE_OVERRIDE_KEY, p);
}

export function wipeAll(): void {
  if (!isBrowser()) return;
  [PROFILE_KEY, DAILY_KEY, TESTS_KEY, EXERCISES_KEY, PHASE_OVERRIDE_KEY].forEach(
    (k) => window.localStorage.removeItem(k),
  );
}

export function exportAll(): string {
  return JSON.stringify(
    {
      profile: getProfile(),
      daily: getDailyLogs(),
      tests: getTestResults(),
      exercises: getExerciseLogs(),
      phaseOverride: getPhaseOverride(),
    },
    null,
    2,
  );
}

// --- IndexedDB for photos ---

const DB_NAME = "sprain-photos";
const STORE = "photos";

async function db(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, 1, {
    upgrade(d) {
      if (!d.objectStoreNames.contains(STORE)) {
        d.createObjectStore(STORE);
      }
    },
  });
}

export async function savePhoto(blob: Blob): Promise<string> {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const database = await db();
  await database.put(STORE, blob, id);
  return id;
}

export async function loadPhoto(id: string): Promise<Blob | null> {
  try {
    const database = await db();
    const blob = (await database.get(STORE, id)) as Blob | undefined;
    return blob ?? null;
  } catch {
    return null;
  }
}

export async function deletePhoto(id: string): Promise<void> {
  try {
    const database = await db();
    await database.delete(STORE, id);
  } catch {
    /* swallow */
  }
}

export async function wipePhotos(): Promise<void> {
  try {
    const database = await db();
    await database.clear(STORE);
  } catch {
    /* swallow */
  }
}
