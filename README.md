# Sprain.AI

Your pocket ankle physical therapist. Tell it your injury type and what week you're at, and it picks an evidence-based plan, gives you self-tests with pass/fail criteria, and tracks your progress.

## Features

- **Three injury protocols** — lateral ankle sprain (JOSPT 2021 CPG), high ankle/syndesmotic sprain, and post-surgical/Brostrom — each broken into phases with week ranges.
- **Phase-appropriate exercises** with sets, reps, holds, frequency, instructions, cues, and links to the source paper.
- **Self-tests with sourced normative values:** weight-bearing lunge, single-leg balance, heel raises, side-hop, figure-of-8 hop, single-leg hop for distance, Y-balance, figure-of-8 girth, FAAM ADL and Sport, pain VAS.
- **Recovery Score ring** — composite 0–100 score from pain, swelling, function tests, and self-report.
- **Symmetry bars + trend charts** for every test.
- **Photo log** stored locally (IndexedDB) with a two-photo compare slider.
- **Auto-advance detector** — when you hit every progression criterion, the app suggests moving to the next phase.
- **Ottawa Ankle Rules safety screen** at onboarding.
- **Red flags banner** with one-tap modal on every page.
- Fully **client-side by default** — no auth, no backend, no API keys required. Your data stays in your browser.
- **Optional AI photo analysis** — when `ANTHROPIC_API_KEY` is configured on the server, an "Analyze with AI" button appears under each logged photo. Tapping sends a downsized copy of the photo to Anthropic and returns a structured observation card (visible swelling 0–10, bruising stage on the standard hemoglobin-breakdown progression, redness, notable findings, comparison to your prior photo). No diagnosis. Without the key set, the button never renders and the app works exactly as before.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000 on your laptop, or from your phone on the same network for camera photo uploads.

To enable the optional AI photo analysis, copy `.env.example` to `.env.local` and set `ANTHROPIC_API_KEY`. On Vercel, set the same variable in Project Settings → Environment Variables.

## Stack

Next.js 14 (App Router) · TypeScript · Tailwind · Recharts · IndexedDB (via `idb`).

## Disclaimer

Sprain.AI is an educational tool that surfaces published rehabilitation protocols. It is not a substitute for in-person medical care. If you have red-flag symptoms, suspect a fracture, or are post-surgical, follow your clinician's instructions first.
