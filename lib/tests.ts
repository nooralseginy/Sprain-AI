export type TestInputKind =
  | "single-injured"
  | "bilateral"
  | "lsi-bilateral"
  | "scale-0-10"
  | "girth-bilateral"
  | "faam-adl"
  | "faam-sport";

export type Comparison =
  | { kind: "absolute-max"; target: number } // value ≤ target = pass (lower is better)
  | { kind: "absolute-below"; target: number } // value < target = pass
  | { kind: "absolute-min"; target: number } // value ≥ target = pass
  | { kind: "lsi-min"; target: number } // injured / uninjured ≥ target (0–1) = pass
  | { kind: "abs-diff-max"; target: number } // |injured - uninjured| ≤ target = pass
  | { kind: "lsi-min-or-absolute-min"; lsi: number; target: number }
  | { kind: "info" };

export type AnkleTest = {
  id: string;
  name: string;
  shortName: string;
  measure: string;
  unit: string;
  equipment: string;
  protocol: string;
  cue?: string;
  input: TestInputKind;
  pass: Comparison;
  sourceId: string;
  higherIsBetter: boolean;
};

export const tests: Record<string, AnkleTest> = {
  painVAS: {
    id: "painVAS",
    name: "Pain (Visual Analog Scale)",
    shortName: "Pain",
    measure: "Current pain at rest, on a 0–10 scale.",
    unit: "/10",
    equipment: "None.",
    protocol:
      "Pick the number that best matches your current ankle pain at rest. 0 = no pain, 10 = worst imaginable.",
    input: "scale-0-10",
    pass: { kind: "absolute-max", target: 3 },
    sourceId: "joSpt2021Cpg",
    higherIsBetter: false,
  },
  walkingPain: {
    id: "walkingPain",
    name: "Walking Pain",
    shortName: "Walking pain",
    measure: "Pain while walking, on a 0–10 scale.",
    unit: "/10",
    equipment: "None.",
    protocol:
      "Pick the number that best matches your ankle pain while walking today, in your boot or brace if you have been told to wear one. If you are not cleared to put weight on it, skip this. 0 = no pain, 10 = worst imaginable.",
    input: "scale-0-10",
    pass: { kind: "absolute-max", target: 3 },
    sourceId: "joSpt2021Cpg",
    higherIsBetter: false,
  },
  swellingGirth: {
    id: "swellingGirth",
    name: "Figure-of-8 Ankle Girth",
    shortName: "Swelling girth",
    measure: "Ankle circumference using the figure-of-8 wrap method (cm).",
    unit: "cm",
    equipment: "Soft tape measure, marker.",
    protocol:
      "Sit on a bed with foot off the edge, ankle in neutral. Place tape zero on the front of the ankle midway between the tibialis anterior tendon and lateral malleolus. Pull tape: medial across navicular tuberosity, down across arch to base of 5th metatarsal, up across the tarsals, over the medial malleolus, around the Achilles, over the lateral malleolus, back to start. Record cm. Repeat on the other ankle for comparison.",
    cue: "ICC 0.99 — very reliable if you keep the same start point each time.",
    input: "girth-bilateral",
    pass: { kind: "abs-diff-max", target: 0.5 },
    sourceId: "figureEightGirth",
    higherIsBetter: false,
  },
  wblt: {
    id: "wblt",
    name: "Weight-Bearing Lunge Test (Knee-to-Wall)",
    shortName: "WBLT",
    measure: "Distance from the wall to the big toe when the knee can just touch the wall (cm).",
    unit: "cm",
    equipment: "Tape measure, wall.",
    protocol:
      "Face the wall, place the toe of the test foot perpendicular to the wall. Bend the knee forward to try to touch the wall, keeping the heel flat. Slide the foot back until you find the furthest distance at which the knee still touches the wall and the heel still stays down. Measure from the wall to the big toe in cm.",
    cue: "Each cm ≈ 3.6° of dorsiflexion. Healthy young adult range: 9–14 cm.",
    input: "bilateral",
    pass: { kind: "abs-diff-max", target: 1.5 },
    sourceId: "wbltNorms",
    higherIsBetter: true,
  },
  singleLegBalanceEO: {
    id: "singleLegBalanceEO",
    name: "Single-Leg Balance, Eyes Open",
    shortName: "Balance EO",
    measure: "Longest time you can balance on the injured leg, eyes open.",
    unit: "seconds",
    equipment: "Stopwatch, flat surface.",
    protocol:
      "Stand on the injured leg, hands on hips, free leg lifted off the floor (no contact with the standing leg). Eyes open, focused on a fixed point. Start the timer; stop when you touch down, lose balance, or hit 60 s.",
    cue: "Target ≥ 30 s.",
    input: "bilateral",
    pass: { kind: "absolute-min", target: 30 },
    sourceId: "joSpt2021Cpg",
    higherIsBetter: true,
  },
  singleLegBalanceEC: {
    id: "singleLegBalanceEC",
    name: "Single-Leg Balance, Eyes Closed",
    shortName: "Balance EC",
    measure: "Longest time you can balance on the injured leg, eyes closed.",
    unit: "seconds",
    equipment: "Stopwatch, flat surface, a spotter.",
    protocol:
      "Stand on the injured leg, hands on hips, eyes closed. Start the timer; stop when you touch down, open your eyes, or hit 30 s.",
    cue: "Target ≥ 10 s.",
    input: "bilateral",
    pass: { kind: "absolute-min", target: 10 },
    sourceId: "joSpt2021Cpg",
    higherIsBetter: true,
  },
  heelRaise: {
    id: "heelRaise",
    name: "Single-Leg Heel Raise to Failure",
    shortName: "Heel raises",
    measure: "Maximum single-leg heel raises until form breakdown.",
    unit: "reps",
    equipment: "Step or flat floor, metronome (optional).",
    protocol:
      "Stand on the ball of one foot on the edge of a step, holding a wall with fingertips for balance. Cadence ~30 reps/min (1 up, 1 down per 2 s). Count reps until you can no longer get fully up, can no longer keep the pace, or need more than fingertip support.",
    cue: "Median healthy adult ≈ 25 reps. Compare to your uninjured side for LSI.",
    input: "lsi-bilateral",
    pass: { kind: "lsi-min-or-absolute-min", lsi: 0.9, target: 25 },
    sourceId: "heelRaise",
    higherIsBetter: true,
  },
  sideHop: {
    id: "sideHop",
    name: "Side-Hop Test (10 reps)",
    shortName: "Side hop",
    measure: "Time to complete 10 lateral hops over a 30 cm line.",
    unit: "seconds",
    equipment: "Tape, ruler, stopwatch.",
    protocol:
      "Mark two parallel lines 30 cm apart on the floor. Stand on the injured leg between them. On 'go', hop laterally over one line, then back over the other = 2 reps. Complete 10 reps as fast as possible.",
    cue: "Cutoff for chronic ankle instability: > 12.88 s indicates impairment.",
    input: "single-injured",
    pass: { kind: "absolute-below", target: 12.88 },
    sourceId: "sideHopDocherty",
    higherIsBetter: false,
  },
  figureEightHop: {
    id: "figureEightHop",
    name: "Figure-of-8 Hop (5 laps)",
    shortName: "Figure-8 hop",
    measure: "Time to complete 5 single-leg figure-of-8 laps around two cones 5 m apart.",
    unit: "seconds",
    equipment: "Two cones, tape measure, stopwatch.",
    protocol:
      "Place two cones 5 m apart. Stand on the injured leg next to cone 1. On 'go', hop in a figure-8 around the two cones; one figure-8 = one lap. Complete 5 laps as fast as possible.",
    cue: "Compare to uninjured side; target within 10%.",
    input: "lsi-bilateral",
    pass: { kind: "lsi-min", target: 0.9 },
    sourceId: "joSpt2021Cpg",
    higherIsBetter: false,
  },
  singleLegHopDistance: {
    id: "singleLegHopDistance",
    name: "Single-Leg Hop for Distance",
    shortName: "Hop distance",
    measure: "Longest distance of a single-leg forward hop and stick.",
    unit: "cm",
    equipment: "Tape measure.",
    protocol:
      "Stand on one leg with toe at a starting line. Hop forward as far as you can; you must stick the landing for 2 s (no extra hop, no second foot down). Measure heel-to-line. 3 trials per side; record the best.",
    cue: "LSI ≥ 90% is the standard return-to-sport benchmark; recent literature suggests ≥ 95% is safer.",
    input: "lsi-bilateral",
    pass: { kind: "lsi-min", target: 0.9 },
    sourceId: "hopLSI",
    higherIsBetter: true,
  },
  yBalanceAnt: {
    id: "yBalanceAnt",
    name: "Y-Balance Anterior Reach",
    shortName: "Y-Balance ANT",
    measure: "Maximum anterior reach distance on single leg (cm).",
    unit: "cm",
    equipment: "Tape measure on floor, tape marker.",
    protocol:
      "Stand on the test leg at the center of a tape 'Y' (one line forward, two back at 135°). Reach the free foot anteriorly as far as possible, lightly touch, and return without touching down. 3 trials; record the best in cm.",
    cue: "Anterior reach asymmetry > 4 cm between limbs is associated with increased lower-extremity injury risk.",
    input: "bilateral",
    pass: { kind: "abs-diff-max", target: 4 },
    sourceId: "yBalance",
    higherIsBetter: true,
  },
  faamAdl: {
    id: "faamAdl",
    name: "FAAM — Activities of Daily Living (21 items)",
    shortName: "FAAM ADL",
    measure: "Self-reported foot/ankle function for daily activities.",
    unit: "%",
    equipment: "None.",
    protocol:
      "Rate 21 daily activities from 'no difficulty' (4) to 'unable to do' (0). The app sums and scales to a 0–100% score.",
    cue: "Healthy = 100%. MDC95 = 5.7 points. Aim for ≥ 90% before return-to-sport.",
    input: "faam-adl",
    pass: { kind: "absolute-min", target: 90 },
    sourceId: "faamMartin",
    higherIsBetter: true,
  },
  faamSport: {
    id: "faamSport",
    name: "FAAM — Sport Subscale (8 items)",
    shortName: "FAAM Sport",
    measure: "Self-reported foot/ankle function for athletic activities.",
    unit: "%",
    equipment: "None.",
    protocol:
      "Rate 8 sport-related items from 'no difficulty' (4) to 'unable to do' (0). The app sums and scales to a 0–100% score.",
    cue: "MDC95 = 12.3 points. Aim for ≥ 80% before unrestricted sport.",
    input: "faam-sport",
    pass: { kind: "absolute-min", target: 80 },
    sourceId: "faamMartin",
    higherIsBetter: true,
  },
};

export const faamAdlItems = [
  "Standing",
  "Walking on even ground",
  "Walking on even ground without shoes",
  "Walking up hills",
  "Walking down hills",
  "Going up stairs",
  "Going down stairs",
  "Walking on uneven ground",
  "Stepping up and down curbs",
  "Squatting",
  "Coming up on your toes",
  "Walking initially",
  "Walking 5 minutes or less",
  "Walking approximately 10 minutes",
  "Walking 15 minutes or greater",
  "Home responsibilities",
  "Activities of daily living",
  "Personal care",
  "Light to moderate work (standing, walking)",
  "Heavy work (push/pulling, climbing, carrying)",
  "Recreational activities",
];

export const faamSportItems = [
  "Running",
  "Jumping",
  "Landing",
  "Starting and stopping quickly",
  "Cutting / lateral movements",
  "Low-impact activities",
  "Ability to perform activity with normal technique",
  "Ability to participate in your desired sport as long as you would like",
];

export type LikertAnswer = 0 | 1 | 2 | 3 | 4 | null;

export function scoreFaam(answers: LikertAnswer[], totalItems: number): number {
  const answered = answers.filter((a): a is 0 | 1 | 2 | 3 | 4 => a !== null);
  if (answered.length < Math.ceil(totalItems * 0.9)) return NaN;
  const sum = answered.reduce<number>((acc, v) => acc + v, 0);
  const maxPossible = answered.length * 4;
  return Math.round((sum / maxPossible) * 1000) / 10;
}

export function evaluatePass(
  test: AnkleTest,
  injured: number,
  uninjured?: number,
  c: Comparison = test.pass,
): boolean {
  switch (c.kind) {
    case "info":
      return true;
    case "absolute-max":
      return injured <= c.target;
    case "absolute-below":
      return injured < c.target;
    case "absolute-min":
      return injured >= c.target;
    case "abs-diff-max":
      if (uninjured === undefined) return false;
      // Rounded so 9.6 - 8.1 counts as exactly 1.5.
      return Math.round(Math.abs(injured - uninjured) * 1000) / 1000 <= c.target;
    case "lsi-min": {
      if (uninjured === undefined || uninjured === 0) return false;
      const ratio = test.higherIsBetter
        ? injured / uninjured
        : uninjured / injured;
      return ratio >= c.target;
    }
    case "lsi-min-or-absolute-min": {
      if (injured >= c.target) return true;
      if (uninjured === undefined || uninjured === 0) return false;
      const ratio = test.higherIsBetter
        ? injured / uninjured
        : uninjured / injured;
      return ratio >= c.lsi;
    }
  }
}

export function computeLSI(
  test: AnkleTest,
  injured: number,
  uninjured?: number,
): number | null {
  if (uninjured === undefined || uninjured === 0) return null;
  const ratio = test.higherIsBetter ? injured / uninjured : uninjured / injured;
  return Math.round(ratio * 1000) / 10;
}
