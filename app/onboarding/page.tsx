"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { InjuryType } from "@/lib/protocols/types";
import { setProfile } from "@/lib/storage";
import { todayISO } from "@/lib/date";

type Step = "intro" | "injury" | "date" | "side" | "ottawa" | "gate";

const ottawaQuestions = [
  "Is there bone pain at the back edge or tip of the OUTER ankle bone (lateral malleolus)?",
  "Is there bone pain at the back edge or tip of the INNER ankle bone (medial malleolus)?",
  "Is there bone pain at the navicular (top of arch, midfoot)?",
  "Is there bone pain at the base of the 5th metatarsal (outside of foot)?",
  "Were you unable to walk 4 steps both right after the injury AND today?",
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("intro");
  const [injury, setInjury] = useState<InjuryType | null>(null);
  const [date, setDate] = useState<string>(todayISO());
  const [side, setSide] = useState<"L" | "R" | null>(null);
  const [ottawa, setOttawa] = useState<(boolean | null)[]>(
    Array(ottawaQuestions.length).fill(null),
  );

  const anyOttawaPositive = ottawa.some((v) => v === true);
  const allOttawaAnswered = ottawa.every((v) => v !== null);

  function finish(cleared: boolean) {
    if (!injury || !side) return;
    setProfile({
      injuryType: injury,
      injuryDate: date,
      injuredSide: side,
      createdAt: todayISO(),
      ottawaCleared: cleared,
    });
    router.replace("/");
  }

  const order: Step[] = ["intro", "injury", "date", "side", "ottawa", "gate"];
  const at = order.indexOf(step);
  const go = (to: Step) => {
    setStep(to);
    window.scrollTo(0, 0);
  };

  return (
    <main data-phase="0" className="field flex min-h-dvh flex-col px-6 pb-[max(28px,env(safe-area-inset-bottom))] pt-[max(18px,env(safe-area-inset-top))]">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
        <div className="flex min-h-[44px] items-center justify-between">
          {at > 0 ? (
            <button onClick={() => go(order[at - 1])} className="min-h-[44px] pr-6 font-semibold">Back</button>
          ) : (
            <span className="text-[17px] font-bold tracking-[-0.02em]">Sprain.AI</span>
          )}
          {at > 0 && at < 5 ? <span className="field-soft tabular-nums">{at} of 4</span> : null}
        </div>

        <div key={step} className="slide flex flex-1 flex-col">
          {step === "intro" ? (
            <Step title="Get back on your feet." action="Set up my plan" onNext={() => go("injury")}>
              <p className="text-[19px] leading-relaxed">
                Tell us about your ankle. You get a short session each day from published rehab guidelines, and tests that show when you’ve met the goals for the next phase.
              </p>
              <p className="field-soft mt-6 leading-relaxed">
                This is not medical advice. If you suspect a fracture, you have new red-flag symptoms, or you’re post-surgery, follow your surgeon’s instructions first.
              </p>
            </Step>
          ) : null}

          {step === "injury" ? (
            <Step title="What happened?" onNext={() => go("date")} disabled={!injury}>
              <div className="space-y-3">
                <Choice selected={injury === "lateral"} title="Rolled ankle" sub="Lateral sprain. Pain on the outside, the most common kind." onClick={() => setInjury("lateral")} />
                <Choice selected={injury === "highAnkle"} title="High ankle sprain" sub="Syndesmotic. Pain above the ankle, often from twisting in sport. Slower to heal." onClick={() => setInjury("highAnkle")} />
                <Choice selected={injury === "postSurgical"} title="Surgery or fracture" sub="Brostrom repair, ORIF, or a healing fracture. Strict weight-bearing rules." onClick={() => setInjury("postSurgical")} />
              </div>
            </Step>
          ) : null}

          {step === "date" ? (
            <Step title="When was it?" onNext={() => go("side")} disabled={!date}>
              <label className="block text-[17px] leading-relaxed">
                The date of your injury, or of your surgery if you had one.
                <input type="date" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value)} className="input input-onfield mt-5 font-semibold" />
              </label>
            </Step>
          ) : null}

          {step === "side" ? (
            <Step title="Which ankle?" onNext={() => go("ottawa")} disabled={!side}>
              <div className="grid grid-cols-2 gap-3">
                <Choice selected={side === "L"} title="Left" onClick={() => setSide("L")} />
                <Choice selected={side === "R"} title="Right" onClick={() => setSide("R")} />
              </div>
            </Step>
          ) : null}

          {step === "ottawa" ? (
            <Step title="Check for a fracture." onNext={() => go("gate")} disabled={!allOttawaAnswered}>
              <p className="text-[17px] leading-relaxed">
                These are the Ottawa Ankle Rules, a validated screen for ankle fractures. Press each spot firmly with your thumb and answer honestly.
              </p>
              {ottawaQuestions.map((q, i) => (
                <fieldset key={q} className="border-b border-current/20 py-6">
                  <legend className="float-left mb-4 w-full text-[17px] font-semibold leading-snug">{q}</legend>
                  <div className="clear-both grid grid-cols-2 gap-3">
                    {[true, false].map((v) => (
                      <button key={String(v)} type="button" aria-pressed={ottawa[i] === v} onClick={() => setOttawa((o) => o.map((x, n) => (n === i ? v : x)))} className={`min-h-[52px] rounded-2xl border-2 font-semibold transition ${ottawa[i] === v ? "border-onfield bg-onfield text-field" : "border-onfield/40"}`}>
                        {v ? "Yes" : "No"}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ))}
            </Step>
          ) : null}

          {step === "gate" && anyOttawaPositive ? (
            <Step title="Get an X-ray first." action="Re-check my answers" onNext={() => go("ottawa")}>
              <p className="text-[19px] leading-relaxed">
                You answered yes to at least one Ottawa Ankle Rule. Those questions are designed to catch hidden fractures. Before starting any rehab plan, get an X-ray. Your doctor or urgent care can clear you, then come back.
              </p>
              <p className="field-soft mt-6 leading-relaxed">
                You can still continue and acknowledge you’ll seek imaging soon, but the plan assumes there is no fracture.
              </p>
              <button onClick={() => finish(false)} className="link mt-4 min-h-[44px] font-semibold">Continue anyway</button>
            </Step>
          ) : null}

          {step === "gate" && !anyOttawaPositive ? (
            <Step title="You’re ready." action="Start my plan" onNext={() => finish(true)}>
              <p className="text-[19px] leading-relaxed">No red-flag findings. Your plan is set up for where you are today.</p>
            </Step>
          ) : null}
        </div>
      </div>
    </main>
  );
}

function Step({ title, children, action = "Continue", onNext, disabled }: { title: string; children: React.ReactNode; action?: string; onNext: () => void; disabled?: boolean }) {
  return (
    <>
      <h1 className="mb-7 mt-8 text-[clamp(3rem,14vw,5rem)] font-bold leading-[.95] tracking-[-0.055em]">{title}</h1>
      <div>{children}</div>
      <div className="mt-auto pt-10">
        <button onClick={onNext} disabled={disabled} className="btn btn-onfield">{action}</button>
      </div>
    </>
  );
}

function Choice({ title, sub, selected, onClick }: { title: string; sub?: string; selected: boolean; onClick: () => void }) {
  return (
    <button aria-pressed={selected} onClick={onClick} className={`min-h-[76px] w-full rounded-3xl border-2 px-5 py-4 text-left transition ${selected ? "border-onfield bg-onfield text-field" : "border-onfield/40"}`}>
      <span className="block text-xl font-bold tracking-[-0.02em]">{title}</span>
      {sub ? <span className="mt-1 block leading-snug">{sub}</span> : null}
    </button>
  );
}
