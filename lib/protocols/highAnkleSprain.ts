import type { Protocol } from "./types";

export const highAnkleSprain: Protocol = {
  id: "highAnkle",
  name: "High Ankle Sprain (Syndesmotic)",
  description:
    "Injury to the tibiofibular syndesmosis. Healing is roughly 2× a lateral sprain — protect rotation and forced dorsiflexion early.",
  totalWeeks: 16,
  primarySourceId: "syndesmoticReview",
  phases: [
    {
      index: 0,
      name: "Phase 1 — Protected (Acute)",
      shortName: "Protected",
      weekStart: 0,
      weekEnd: 2,
      goals: [
        "Protect the syndesmosis from rotation and DF stress",
        "Reduce swelling and pain",
        "Maintain motion at the foot, knee, and hip",
      ],
      exercises: [
        {
          id: "boot-walking",
          name: "Walking boot, weight-bearing as tolerated",
          category: "education",
          frequencyPerDay: 1,
          instructions:
            "Wear a CAM boot for all weight-bearing in week 1–2. Keep heel-strike to toe-off gait. No barefoot walking.",
          cue: "The boot blocks rotation — that's the goal.",
          sourceId: "syndesmoticReview",
        },
        {
          id: "elevation-compression-high",
          name: "Elevation + compression (10 min)",
          category: "education",
          holdSeconds: 600,
          frequencyPerDay: 3,
          instructions:
            "Ankle above heart, snug wrap. Use generously in the first 2 weeks.",
          cue: "Above heart, not just on a pillow.",
          sourceId: "peaceAndLove",
        },
        {
          id: "pf-df-rom-pain-free",
          name: "Plantarflexion / dorsiflexion ROM (pain-free only)",
          category: "rom",
          sets: 2,
          reps: 15,
          frequencyPerDay: 2,
          instructions:
            "Out of the boot, seated. Point and flex the ankle slowly within a pain-free range. No inversion / eversion yet.",
          cue: "Strictly sagittal plane. No twisting.",
          sourceId: "syndesmoticReview",
        },
        {
          id: "knee-hip-mobility",
          name: "Knee + hip mobility (clamshells, hip flexor stretch)",
          category: "rom",
          sets: 2,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Maintain proximal joint mobility while the ankle is protected. 15 reps clamshells, 30 s hip flexor stretch each side.",
          cue: "Don't let the leg stiffen up while you protect the ankle.",
          sourceId: "syndesmoticReview",
        },
      ],
      testIds: ["painVAS", "swellingGirth", "walkingPain"],
      progressionCriteria: [
        {
          testId: "walkingPain",
          description: "Walking pain in boot ≤ 2/10",
          pass: { kind: "absolute-max", target: 2 },
        },
      ],
      warnings: [
        "Do NOT test the squeeze or external rotation maneuvers on yourself.",
        "Pain that radiates UP the shin or worsens with calf squeeze is a red flag — see a doctor.",
      ],
    },
    {
      index: 1,
      name: "Phase 2 — Subacute",
      shortName: "Subacute",
      weekStart: 2,
      weekEnd: 6,
      goals: [
        "Wean from the boot",
        "Restore full dorsiflexion",
        "Build calf and tibialis strength",
        "Begin balance work",
      ],
      exercises: [
        {
          id: "calf-stretch-high",
          name: "Long-duration calf stretch",
          category: "rom",
          sets: 3,
          holdSeconds: 45,
          frequencyPerDay: 2,
          instructions:
            "Towel stretch in long-sitting, knee straight then bent. Slow and patient — syndesmosis prefers gradual loading.",
          cue: "Push to a 4/10 stretch only.",
          sourceId: "syndesmoticReview",
        },
        {
          id: "theraband-df-pf",
          name: "Theraband DF + PF only",
          category: "strength",
          sets: 3,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Resistance band, dorsiflexion 15 reps then plantarflexion 15 reps. Skip inversion/eversion until week 4–5.",
          cue: "Slow, controlled.",
          sourceId: "syndesmoticReview",
        },
        {
          id: "double-heel-raises",
          name: "Double-leg heel raises",
          category: "strength",
          sets: 3,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Both feet, full ROM, 2 s up, 3 s down. Bridge to single-leg as pain allows in week 5–6.",
          cue: "Symmetric weight on both feet.",
          sourceId: "syndesmoticReview",
        },
        {
          id: "double-leg-balance",
          name: "Double-leg balance on foam",
          category: "balance",
          sets: 3,
          holdSeconds: 30,
          frequencyPerDay: 1,
          instructions:
            "Stand on a folded pillow or foam pad, feet shoulder-width. Eyes open then closed.",
          cue: "Build to single-leg only when DF is full.",
          sourceId: "syndesmoticReview",
        },
        {
          id: "pool-walking",
          name: "Pool walking (if accessible)",
          category: "education",
          frequencyPerDay: 1,
          holdSeconds: 900,
          instructions:
            "Waist-deep water, walk forward, backward, and sideways for 15 min. Skip if no pool.",
          cue: "Buoyancy unloads the joint — useful between weeks 3 and 5.",
          sourceId: "syndesmoticReview",
        },
      ],
      testIds: ["painVAS", "swellingGirth", "wblt", "singleLegBalanceEO", "heelRaise", "walkingPain"],
      progressionCriteria: [
        {
          testId: "wblt",
          description: "WBLT within 2 cm of uninjured side",
          pass: { kind: "abs-diff-max", target: 2 },
        },
        {
          testId: "singleLegBalanceEO",
          description: "Eyes-open single-leg balance ≥ 30 s",
        },
        {
          testId: "walkingPain",
          description: "Walking unbooted with no pain (≤ 1/10)",
          pass: { kind: "absolute-max", target: 1 },
        },
      ],
      warnings: [
        "Any sharp pain with rotation is a red flag — stop and see a clinician.",
      ],
    },
    {
      index: 2,
      name: "Phase 3 — Advanced strengthening + proprioception",
      shortName: "Advanced",
      weekStart: 6,
      weekEnd: 12,
      goals: [
        "Single-leg strength and balance",
        "Tolerate light jogging",
        "Tolerate controlled change-of-direction",
      ],
      exercises: [
        {
          id: "single-leg-heel-raise-high",
          name: "Single-leg heel raise off step",
          category: "strength",
          sets: 3,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Edge of a step, lower heel below step level, drive up. 2 s up, 3 s down.",
          cue: "Log your max reps weekly.",
          sourceId: "heelRaise",
        },
        {
          id: "theraband-4way-high",
          name: "Theraband 4-way (now adding Inv / Ev)",
          category: "strength",
          sets: 3,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Now safe to add inversion and eversion. 15 reps each of all 4 directions.",
          cue: "Eversion strength supports the syndesmosis.",
          sourceId: "syndesmoticReview",
        },
        {
          id: "y-balance-reaches-high",
          name: "Y-balance reaches",
          category: "balance",
          sets: 3,
          reps: 5,
          frequencyPerDay: 1,
          instructions:
            "Single-leg, reach the free foot anterior, posteromedial, posterolateral. Don't touch down.",
          cue: "Slow and measured.",
          sourceId: "yBalance",
        },
        {
          id: "jog-progression",
          name: "Linear jog progression",
          category: "plyometric",
          frequencyPerDay: 1,
          instructions:
            "Start with 4 × 1 min jog / 1 min walk. Build by 1 min per session up to a 15 min continuous jog.",
          cue: "No twisting, no hills, no sand. Flat ground only.",
          sourceId: "syndesmoticReview",
        },
      ],
      testIds: ["wblt", "heelRaise", "singleLegBalanceEC", "yBalanceAnt", "painVAS"],
      progressionCriteria: [
        {
          testId: "heelRaise",
          description: "Single-leg heel raise ≥ 20 reps",
          pass: { kind: "absolute-min", target: 20 },
        },
        {
          testId: "singleLegBalanceEC",
          description: "Eyes-closed single-leg balance ≥ 10 s",
        },
        {
          testId: "yBalanceAnt",
          description: "Anterior Y-balance within 4 cm of uninjured",
        },
      ],
      warnings: [
        "Syndesmosis healing is slow. Don't rush into cutting drills.",
      ],
    },
    {
      index: 3,
      name: "Phase 4 — Return-to-Sport",
      shortName: "RTS",
      weekStart: 12,
      weekEnd: 16,
      goals: [
        "Symmetric hop battery",
        "Cutting and pivoting tolerated",
        "Confidence and sport-specific drills",
      ],
      exercises: [
        {
          id: "hop-battery-high",
          name: "Single-leg hop battery (forward, lateral, rotational)",
          category: "plyometric",
          sets: 3,
          reps: 10,
          frequencyPerDay: 1,
          instructions:
            "10 reps each direction. Stick each landing 2 s.",
          cue: "Rotational hops are the last step — confirm they're pain-free.",
          sourceId: "hopLSI",
        },
        {
          id: "cutting-drills",
          name: "Cutting drills (45° then 90°)",
          category: "plyometric",
          sets: 4,
          reps: 5,
          frequencyPerDay: 1,
          instructions:
            "Cone-to-cone shuffle at 45° angle for week 1, then 90° cuts. Start at 60% speed.",
          cue: "Build speed gradually.",
          sourceId: "syndesmoticReview",
        },
        {
          id: "sport-specific-high",
          name: "Sport-specific drill",
          category: "plyometric",
          frequencyPerDay: 1,
          instructions:
            "10–15 min of your sport at 70% effort, then 80%, then full.",
          cue: "Tape or brace for the first 6 weeks of RTS — syndesmosis is high re-injury risk.",
          sourceId: "syndesmoticReview",
        },
      ],
      testIds: ["sideHop", "singleLegHopDistance", "figureEightHop", "faamSport"],
      progressionCriteria: [
        { testId: "sideHop", description: "Side-hop < 12.88 s" },
        {
          testId: "singleLegHopDistance",
          description: "Hop for distance ≥ 90% LSI",
        },
        { testId: "faamSport", description: "FAAM Sport ≥ 80%" },
      ],
      warnings: [
        "Brace or tape during sport for at least 6 weeks after returning.",
      ],
    },
  ],
};
