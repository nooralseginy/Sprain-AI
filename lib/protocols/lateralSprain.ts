import type { Protocol } from "./types";

export const lateralSprain: Protocol = {
  id: "lateral",
  name: "Lateral Ankle Sprain",
  description:
    "Inversion sprain of the ATFL ± CFL — the standard 'rolled ankle'. Four-phase protocol grounded in the JOSPT 2021 CPG and the PEACE & LOVE framework.",
  totalWeeks: 12,
  primarySourceId: "joSpt2021Cpg",
  phases: [
    {
      index: 0,
      name: "Phase 1 — Acute (PEACE)",
      shortName: "Acute",
      weekStart: 0,
      weekEnd: 1,
      goals: [
        "Protect tissue from further injury",
        "Reduce swelling and pain",
        "Restore pain-free ankle motion in safe planes",
        "Educate: avoid NSAIDs and ice abuse; expect normal healing",
      ],
      exercises: [
        {
          id: "ankle-alphabet",
          name: "Ankle alphabet",
          category: "rom",
          sets: 1,
          reps: 26,
          frequencyPerDay: 3,
          instructions:
            "Seated with the foot off the floor, trace each letter of the alphabet in the air with your big toe. Move from the ankle, keep the knee still.",
          cue: "Stay in the pain-free zone. No clicking or sharp pain.",
          sourceId: "joSpt2021Cpg",
        },
        {
          id: "elevation-compression",
          name: "Elevation + compression (10 min)",
          category: "education",
          frequencyPerDay: 3,
          holdSeconds: 600,
          instructions:
            "Lie down, prop the ankle above the level of your heart, with a snug compression wrap. Use this any time swelling feels worse.",
          cue: "Above the heart, not just on a pillow.",
          sourceId: "peaceAndLove",
        },
        {
          id: "isometric-eversion",
          name: "Isometric eversion against wall",
          category: "strength",
          sets: 3,
          reps: 10,
          holdSeconds: 5,
          frequencyPerDay: 1,
          instructions:
            "Sit beside a wall, press the outside of your foot into the wall, no movement. Hold 5 s, relax 5 s.",
          cue: "Push at ~30–50% effort if it's pain-free; back off if pain >3/10.",
          sourceId: "joSpt2021Cpg",
        },
        {
          id: "isometric-inversion",
          name: "Isometric inversion against wall",
          category: "strength",
          sets: 3,
          reps: 10,
          holdSeconds: 5,
          frequencyPerDay: 1,
          instructions:
            "Sit with feet together, press the inside of your foot into your other foot. No movement.",
          cue: "Same effort rules as eversion.",
          sourceId: "joSpt2021Cpg",
        },
        {
          id: "weight-shifts",
          name: "Standing weight shifts (as tolerated)",
          category: "balance",
          sets: 2,
          reps: 20,
          frequencyPerDay: 2,
          instructions:
            "Stand near a counter for support. Shift weight gently toward the injured side until you feel mild stretch, return. Stay under your pain threshold.",
          cue: "Only if you can bear weight without sharp pain.",
          sourceId: "peaceAndLove",
        },
      ],
      testIds: ["painVAS", "swellingGirth", "wblt", "walkingPain"],
      progressionCriteria: [
        {
          testId: "painVAS",
          description: "Resting pain ≤ 2/10",
          pass: { kind: "absolute-max", target: 2 },
        },
        {
          testId: "walkingPain",
          description: "Walking pain ≤ 3/10",
          pass: { kind: "absolute-max", target: 3 },
        },
        {
          testId: "wblt",
          description: "WBLT within 3 cm of uninjured side (early ROM return)",
          pass: { kind: "abs-diff-max", target: 3 },
        },
      ],
      warnings: [
        "Avoid stretching into pain or forced inversion in week 1.",
        "Skip NSAIDs unless prescribed — they may slow tissue healing in the first 3–5 days.",
      ],
    },
    {
      index: 1,
      name: "Phase 2 — Subacute (LOVE)",
      shortName: "Subacute",
      weekStart: 1,
      weekEnd: 3,
      goals: [
        "Restore full ankle dorsiflexion ROM",
        "Rebuild strength in all 4 directions",
        "Begin proprioceptive loading",
        "Walk with a normal gait without a limp",
      ],
      exercises: [
        {
          id: "calf-stretch-towel",
          name: "Long-duration calf stretch (gastroc + soleus)",
          category: "rom",
          sets: 3,
          holdSeconds: 45,
          frequencyPerDay: 2,
          instructions:
            "Sit, loop a towel around the ball of your foot, gently pull the toes toward you with the knee straight (gastroc). Repeat with knee bent ~30° (soleus).",
          cue: "Stretch to a 4/10 stretch — never a sharp pain.",
          sourceId: "joSpt2021Cpg",
        },
        {
          id: "theraband-4way",
          name: "Theraband 4-way ankle (DF / PF / Inv / Ev)",
          category: "strength",
          sets: 3,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Anchor a resistance band. Do 15 reps each direction: dorsiflexion, plantarflexion, inversion, eversion. Slow eccentric — 3 s out, 3 s back.",
          cue: "Eversion is the priority direction for ATFL sprains.",
          sourceId: "joSpt2021Cpg",
        },
        {
          id: "towel-scrunches",
          name: "Towel scrunches",
          category: "strength",
          sets: 3,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Place a towel on a smooth floor, scrunch it toward you with your toes. Reset and repeat.",
          cue: "Activates intrinsic foot muscles — often weak after a sprain.",
          sourceId: "joSpt2021Cpg",
        },
        {
          id: "seated-heel-raises",
          name: "Seated heel raises",
          category: "strength",
          sets: 3,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Sit with feet flat. Lift heels as high as you can, hold 1 s at the top, lower slowly.",
          cue: "Bridge to standing heel raises once pain-free.",
          sourceId: "joSpt2021Cpg",
        },
        {
          id: "single-leg-balance-eo",
          name: "Single-leg balance, eyes open",
          category: "balance",
          sets: 3,
          holdSeconds: 30,
          frequencyPerDay: 1,
          instructions:
            "Stand on the injured leg near a counter for safety. Hold for up to 30 s. Build to 30 s without touching down.",
          cue: "Look at a fixed point ~6 m away.",
          sourceId: "joSpt2021Cpg",
        },
      ],
      testIds: ["painVAS", "swellingGirth", "wblt", "singleLegBalanceEO", "heelRaise", "walkingPain"],
      progressionCriteria: [
        { testId: "wblt", description: "WBLT within 1.5 cm of uninjured" },
        {
          testId: "singleLegBalanceEO",
          description: "Single-leg balance eyes open ≥ 30 s",
        },
        {
          testId: "walkingPain",
          description: "No pain during daily walking (≤ 1/10)",
          pass: { kind: "absolute-max", target: 1 },
        },
      ],
      warnings: [
        "Stop and reassess if swelling rebounds the next morning.",
        "If you still can't walk without a limp by end of week 3, see a clinician — consider missed fracture or syndesmosis injury.",
      ],
    },
    {
      index: 2,
      name: "Phase 3 — Functional",
      shortName: "Functional",
      weekStart: 3,
      weekEnd: 6,
      goals: [
        "Full single-leg strength and balance",
        "Tolerate jogging on flat ground",
        "Restore dynamic stability under perturbation",
      ],
      exercises: [
        {
          id: "single-leg-heel-raise",
          name: "Single-leg heel raise off step",
          category: "strength",
          sets: 3,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Stand on the ball of one foot on the edge of a step. Lower the heel below the step, then rise as high as possible. 2 s up, 3 s down.",
          cue: "If you can't hit 15 yet, work to failure and log the count.",
          sourceId: "heelRaise",
        },
        {
          id: "single-leg-balance-ec",
          name: "Single-leg balance, eyes closed",
          category: "balance",
          sets: 3,
          holdSeconds: 20,
          frequencyPerDay: 1,
          instructions:
            "Eyes closed, stand on the injured leg. Use a counter to start, progress to no support.",
          cue: "Add a pillow under your foot once you hit 20 s.",
          sourceId: "joSpt2021Cpg",
        },
        {
          id: "y-balance-reaches",
          name: "Y-balance reaches (3 directions)",
          category: "balance",
          sets: 3,
          reps: 5,
          frequencyPerDay: 1,
          instructions:
            "Stand on injured leg, reach the other foot as far as you can anterior, posteromedial, and posterolateral. Return to start each rep.",
          cue: "Don't touch down with the reaching foot.",
          sourceId: "yBalance",
        },
        {
          id: "lateral-band-walks",
          name: "Lateral band walks",
          category: "strength",
          sets: 3,
          reps: 15,
          frequencyPerDay: 1,
          instructions:
            "Band just above the knees. Mini-squat position, sidestep 15 steps each direction. Keep tension on the band the whole time.",
          cue: "Targets hip abductors that protect the ankle.",
          sourceId: "joSpt2021Cpg",
        },
        {
          id: "double-leg-pogo",
          name: "Double-leg pogo hops (intro plyo)",
          category: "plyometric",
          sets: 3,
          reps: 20,
          frequencyPerDay: 1,
          instructions:
            "Hop in place, stiff ankles, soft knees. 20 quick reps.",
          cue: "Land quietly — that's the goal.",
          sourceId: "joSpt2021Cpg",
        },
      ],
      testIds: ["wblt", "singleLegBalanceEC", "heelRaise", "yBalanceAnt", "swellingGirth", "painVAS"],
      progressionCriteria: [
        {
          testId: "heelRaise",
          description: "Single-leg heel raise ≥ 20 reps (or ≥ 85% LSI)",
          pass: { kind: "lsi-min-or-absolute-min", lsi: 0.85, target: 20 },
        },
        {
          testId: "singleLegBalanceEC",
          description: "Eyes-closed balance ≥ 10 s",
        },
        {
          testId: "yBalanceAnt",
          description: "Anterior Y-balance within 4 cm of uninjured",
        },
      ],
      warnings: [
        "If hopping reproduces sharp lateral pain, drop back to phase 2 strengthening.",
      ],
    },
    {
      index: 3,
      name: "Phase 4 — Return-to-Sport",
      shortName: "RTS",
      weekStart: 6,
      weekEnd: 12,
      goals: [
        "Symmetric performance across hop battery",
        "Tolerate cutting, deceleration, and sport-specific drills",
        "Confidence on uneven ground",
      ],
      exercises: [
        {
          id: "single-leg-hops-forward",
          name: "Single-leg forward hops",
          category: "plyometric",
          sets: 3,
          reps: 10,
          frequencyPerDay: 1,
          instructions:
            "Hop forward on one leg, stick the landing for 2 s. Reset between reps.",
          cue: "Quality > distance. Knee tracks over toes.",
          sourceId: "hopLSI",
        },
        {
          id: "lateral-hops",
          name: "Lateral single-leg hops",
          category: "plyometric",
          sets: 3,
          reps: 10,
          frequencyPerDay: 1,
          instructions:
            "Hop side-to-side over a line, single leg. Stick each landing.",
          cue: "This is the most ankle-specific plyometric — go slow first.",
          sourceId: "sideHopDocherty",
        },
        {
          id: "agility-figure8",
          name: "Figure-of-8 run",
          category: "plyometric",
          sets: 4,
          reps: 1,
          frequencyPerDay: 1,
          instructions:
            "Set two cones ~5 m apart. Run a figure-8 around them, 4 laps. Time yourself.",
          cue: "Compare your time week-over-week.",
          sourceId: "joSpt2021Cpg",
        },
        {
          id: "sport-specific",
          name: "Sport-specific drill (your choice)",
          category: "plyometric",
          sets: 1,
          frequencyPerDay: 1,
          instructions:
            "Pick a drill from your sport — dribbling, route running, kata — and do 10–15 min at 70% intensity, building each session.",
          cue: "Tape or brace the ankle for the first 4 weeks of RTS.",
          sourceId: "joSpt2021Cpg",
        },
      ],
      testIds: ["sideHop", "singleLegHopDistance", "figureEightHop", "heelRaise", "yBalanceAnt", "faamSport"],
      progressionCriteria: [
        { testId: "sideHop", description: "Side-hop test < 12.88 s" },
        {
          testId: "singleLegHopDistance",
          description: "Single-leg hop for distance ≥ 90% of uninjured (LSI)",
        },
        { testId: "faamSport", description: "FAAM Sport ≥ 80%" },
      ],
      warnings: [
        "Re-injury risk is highest in the first 3 months. Tape or brace during competition.",
      ],
    },
  ],
};
