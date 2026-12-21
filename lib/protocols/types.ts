import type { Comparison } from "../tests";

export type InjuryType = "lateral" | "highAnkle" | "postSurgical";

export type Exercise = {
  id: string;
  name: string;
  category: "rom" | "strength" | "balance" | "plyometric" | "education";
  sets?: number;
  reps?: number;
  holdSeconds?: number;
  frequencyPerDay?: number;
  instructions: string;
  cue?: string;
  sourceId?: string;
};

export type ProgressionCriterion = {
  testId: string;
  description: string;
  /** This phase's target, when it differs from the test's own. Must match the description. */
  pass?: Comparison;
};

export type Phase = {
  index: number;
  name: string;
  shortName: string;
  weekStart: number;
  weekEnd: number;
  goals: string[];
  exercises: Exercise[];
  testIds: string[];
  progressionCriteria: ProgressionCriterion[];
  warnings: string[];
};

export type Protocol = {
  id: InjuryType;
  name: string;
  description: string;
  totalWeeks: number;
  phases: Phase[];
  primarySourceId: string;
};
