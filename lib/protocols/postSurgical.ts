import type { Protocol } from "./types";

export const postSurgical: Protocol = {
  id: "postSurgical",
  name: "Post-Surgical / Fracture",
  description:
    "Modified Brostrom, ORIF, or comparable repair. Strict weight-bearing milestones — follow your surgeon's restrictions first; this app is a supplement, not a replacement.",
  totalWeeks: 16,
  primarySourceId: "brostromMgh",
  phases: [
    {
      index: 0,
      name: "Phase 1 — NWB (Splint / Boot)",
      shortName: "NWB",
      weekStart: 0,
      weekEnd: 3,
      goals: [
        "Protect the surgical repair",
        "Control swelling",
        "Maintain hip/knee motion and circulation",
      ],
      exercises: [
        {
          id: "toe-wiggles",
          name: "Toe wiggles (in boot/splint)",
          category: "rom",
          sets: 3,
          reps: 20,
          frequencyPerDay: 4,
          instructions:
            "Wiggle toes for 20 reps, 4× a day. Helps blood flow and reduces stiffness.",
          cue: "Just the toes — ankle stays still.",
          sourceId: "brostromMgh",
        },
        {
          id: "elevation-post-op",
          name: "Elevation (above heart, 20 min)",
          category: "education",
          holdSeconds: 1200,
          frequencyPerDay: 4,
          instructions:
            "Lie down with the ankle elevated above heart level for 20 min. Use ice over the boot per surgeon instructions.",
          cue: "Elevation is the #1 swelling control tool in week 1.",
          sourceId: "brostromMgh",
        },
        {
          id: "hip-knee-circulation",
          name: "Hip + knee strengthening (seated)",
          category: "strength",
          sets: 3,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Seated knee extensions, hip flexion marches, glute squeezes. 15 reps each. Keep ankle in the boot/splint.",
          cue: "Stay strong proximally while the ankle protects.",
          sourceId: "brostromMgh",
        },
        {
          id: "calf-pumps",
          name: "Active calf pumps (in boot if tolerated)",
          category: "rom",
          sets: 3,
          reps: 20,
          frequencyPerDay: 4,
          instructions:
            "Gently point and flex the foot. Helps prevent DVT. Stop if cleared NWB and surgeon disallows.",
          cue: "Confirm with your surgeon — some protocols delay this until week 2.",
          sourceId: "brostromMgh",
        },
      ],
      testIds: ["painVAS", "swellingGirth"],
      progressionCriteria: [
        {
          testId: "painVAS",
          description: "Rest pain ≤ 3/10",
        },
      ],
      warnings: [
        "Strict non-weight-bearing — even toe-touch can compromise repair.",
        "Calf swelling, deep calf pain, or shortness of breath = ER for DVT/PE workup.",
        "Increasing redness, drainage, or fever = call your surgeon immediately.",
      ],
    },
    {
      index: 1,
      name: "Phase 2 — PWB → FWB in Boot",
      shortName: "PWB→FWB",
      weekStart: 3,
      weekEnd: 6,
      goals: [
        "Progress to full weight-bearing in a boot",
        "Restore plantar / dorsiflexion ROM",
        "Begin gentle ankle strengthening",
      ],
      exercises: [
        {
          id: "pf-df-aprom",
          name: "Active-assisted DF / PF ROM",
          category: "rom",
          sets: 3,
          reps: 15,
          frequencyPerDay: 2,
          instructions:
            "Out of the boot, seated. Slow point and flex. No inversion or eversion yet.",
          cue: "Sagittal plane only until cleared by surgeon.",
          sourceId: "brostromMgh",
        },
        {
          id: "boot-weaning",
          name: "Boot weaning walks",
          category: "education",
          frequencyPerDay: 2,
          instructions:
            "Increase walking time in the boot. Surgeon clearance for FWB is required — follow their timeline.",
          cue: "Limp = too much. Take it back a step.",
          sourceId: "brostromMgh",
        },
        {
          id: "isometric-df-pf",
          name: "Isometric DF / PF (no resistance)",
          category: "strength",
          sets: 3,
          reps: 10,
          holdSeconds: 5,
          frequencyPerDay: 1,
          instructions:
            "Press foot into the floor or your hand — no movement. 5 s holds.",
          cue: "Tendon-friendly, scar-friendly.",
          sourceId: "brostromMgh",
        },
        {
          id: "seated-theraband-df-pf",
          name: "Theraband DF + PF",
          category: "strength",
          sets: 3,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Light band, DF then PF. 15 reps each. Skip inversion/eversion until phase 3.",
          cue: "Pain-free, no clicking.",
          sourceId: "brostromMgh",
        },
      ],
      testIds: ["painVAS", "swellingGirth", "wblt", "walkingPain"],
      progressionCriteria: [
        {
          testId: "wblt",
          description: "WBLT within 3 cm of uninjured side",
          pass: { kind: "abs-diff-max", target: 3 },
        },
        {
          testId: "walkingPain",
          description: "Walking in boot pain ≤ 2/10",
          pass: { kind: "absolute-max", target: 2 },
        },
      ],
      warnings: [
        "Do not skip the surgeon's appointment that clears you for FWB.",
        "Inversion stress is the most dangerous move for a Brostrom repair — wait until week 6+ minimum.",
      ],
    },
    {
      index: 2,
      name: "Phase 3 — Strengthening (Out of Boot to ASO)",
      shortName: "Strength",
      weekStart: 6,
      weekEnd: 10,
      goals: [
        "Transition to lace-up ankle support (ASO)",
        "Full multi-plane strengthening",
        "Single-leg heel raises",
        "Normal walking gait",
      ],
      exercises: [
        {
          id: "theraband-4way-postop",
          name: "Theraband 4-way (now add Inv / Ev)",
          category: "strength",
          sets: 3,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Now safe — DF, PF, INV, EV. Start light, build resistance.",
          cue: "Eversion is the priority direction.",
          sourceId: "brostromMgh",
        },
        {
          id: "double-leg-heel-raise-postop",
          name: "Double-leg heel raise → single-leg",
          category: "strength",
          sets: 3,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Start double-leg week 6, transition to single-leg as tolerated by week 8–9.",
          cue: "Full ROM. Pause at the top.",
          sourceId: "brostromMgh",
        },
        {
          id: "single-leg-balance-postop",
          name: "Single-leg balance",
          category: "balance",
          sets: 3,
          holdSeconds: 30,
          frequencyPerDay: 1,
          instructions:
            "Stand on the surgical side, build from eyes open to eyes closed.",
          cue: "Goal: 30 s eyes open by end of phase 3.",
          sourceId: "brostromMgh",
        },
        {
          id: "stationary-bike",
          name: "Stationary bike",
          category: "education",
          frequencyPerDay: 1,
          holdSeconds: 900,
          instructions:
            "15 min, low resistance. Builds aerobic base without ankle stress.",
          cue: "Safe cardio while the repair finishes maturing.",
          sourceId: "brostromMgh",
        },
      ],
      testIds: ["wblt", "heelRaise", "singleLegBalanceEO", "singleLegBalanceEC", "painVAS"],
      progressionCriteria: [
        {
          testId: "heelRaise",
          description: "Single-leg heel raise ≥ 15 reps",
          pass: { kind: "absolute-min", target: 15 },
        },
        {
          testId: "singleLegBalanceEO",
          description: "Eyes-open single-leg balance ≥ 30 s",
        },
        { testId: "wblt", description: "WBLT within 1.5 cm of uninjured" },
      ],
      warnings: [
        "No cutting, no plyometrics, no sport until cleared by surgeon (typically week 12+).",
      ],
    },
    {
      index: 3,
      name: "Phase 4 — Functional / RTS Prep",
      shortName: "Functional",
      weekStart: 10,
      weekEnd: 16,
      goals: [
        "Jogging tolerance",
        "Single-leg plyometrics",
        "Return-to-sport readiness",
      ],
      exercises: [
        {
          id: "jog-progression-postop",
          name: "Walk-jog progression",
          category: "plyometric",
          frequencyPerDay: 1,
          instructions:
            "4 × 1 min jog / 1 min walk. Build to 15 min continuous over 3 weeks.",
          cue: "Flat ground only.",
          sourceId: "brostromMgh",
        },
        {
          id: "double-then-single-hops",
          name: "Double-leg hops → single-leg hops",
          category: "plyometric",
          sets: 3,
          reps: 10,
          frequencyPerDay: 1,
          instructions:
            "Start double-leg pogo hops. Progress to single-leg forward, then lateral, by end of phase 4.",
          cue: "Quality > intensity.",
          sourceId: "hopLSI",
        },
        {
          id: "y-balance-postop",
          name: "Y-balance reaches",
          category: "balance",
          sets: 3,
          reps: 5,
          frequencyPerDay: 1,
          instructions:
            "All 3 directions, single leg.",
          cue: "Compare your reach distances week-over-week.",
          sourceId: "yBalance",
        },
        {
          id: "sport-specific-postop",
          name: "Sport-specific drill (cleared by surgeon)",
          category: "plyometric",
          frequencyPerDay: 1,
          instructions:
            "Only after surgeon clearance and meeting all phase 3 metrics. Start at 50% intensity.",
          cue: "Re-injury risk is highest in the first 6 months post-op.",
          sourceId: "brostromMgh",
        },
      ],
      testIds: ["heelRaise", "yBalanceAnt", "sideHop", "singleLegHopDistance", "faamSport"],
      progressionCriteria: [
        {
          testId: "singleLegHopDistance",
          description: "Hop for distance ≥ 90% LSI",
        },
        { testId: "sideHop", description: "Side-hop < 12.88 s" },
        { testId: "faamSport", description: "FAAM Sport ≥ 80%" },
      ],
      warnings: [
        "RTS only with surgeon clearance + meeting metrics.",
        "Brace or tape for 6+ months in any cutting sport.",
      ],
    },
  ],
};
