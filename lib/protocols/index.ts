import type { InjuryType, Phase, Protocol } from "./types";
import { lateralSprain } from "./lateralSprain";
import { highAnkleSprain } from "./highAnkleSprain";
import { postSurgical } from "./postSurgical";

export const protocols: Record<InjuryType, Protocol> = {
  lateral: lateralSprain,
  highAnkle: highAnkleSprain,
  postSurgical: postSurgical,
};

export function getProtocol(type: InjuryType): Protocol {
  return protocols[type];
}

export function getPhaseByWeek(protocol: Protocol, week: number): Phase {
  const last = protocol.phases[protocol.phases.length - 1];
  if (week >= last.weekStart) {
    for (let i = protocol.phases.length - 1; i >= 0; i--) {
      if (week >= protocol.phases[i].weekStart) return protocol.phases[i];
    }
  }
  for (const phase of protocol.phases) {
    if (week >= phase.weekStart && week < phase.weekEnd) return phase;
  }
  return protocol.phases[0];
}

export function getPhaseByIndex(protocol: Protocol, index: number): Phase {
  return (
    protocol.phases[Math.max(0, Math.min(index, protocol.phases.length - 1))] ??
    protocol.phases[0]
  );
}

/** The target this phase sets for a test, if it sets its own. */
export function phaseTarget(phase: Phase, testId: string) {
  return phase.progressionCriteria.find((c) => c.testId === testId)?.pass;
}

export type { InjuryType, Phase, Protocol };
