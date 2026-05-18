"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import type { InjuryType } from "@/lib/protocols/types";
import { setProfile } from "@/lib/storage";
import { todayISO } from "@/lib/date";
import {
  LateralSprainIcon,
  HighAnkleSprainIcon,
  PostSurgicalIcon,
  OttawaLateralMalleolusIcon,
  OttawaMedialMalleolusIcon,
  OttawaNavicularIcon,
  OttawaFifthMetatarsalIcon,
  OttawaWeightBearingIcon,
} from "@/components/AnatomyIcon";

type Step = "intro" | "injury" | "date" | "side" | "ottawa" | "gate";

const ottawaQuestions = [
  "Is there bone pain at the back edge or tip of the OUTER ankle bone (lateral malleolus)?",
  "Is there bone pain at the back edge or tip of the INNER ankle bone (medial malleolus)?",
  "Is there bone pain at the navicular (top of arch, midfoot)?",
  "Is there bone pain at the base of the 5th metatarsal (outside of foot)?",
  "Were you unable to walk 4 steps both right after the injury AND today?",
];

const ottawaIcons = [
  OttawaLateralMalleolusIcon,
  OttawaMedialMalleolusIcon,
  OttawaNavicularIcon,
  OttawaFifthMetatarsalIcon,
  OttawaWeightBearingIcon,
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

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="text-xs uppercase tracking-wider text-ink/50">
          Sprain.AI
        </div>
        <h1 className="mt-1 text-2xl font-semibold">Set up your recovery</h1>
        <p className="mx-auto mt-1 max-w-sm text-sm text-ink/60">
          Five quick questions, then your plan is ready.
        </p>
      </div>

      {step === "intro" ? (
        <Card>
          <h2 className="text-lg font-semibold">How this app works</h2>
          <ol className="mt-3 space-y-2 text-sm text-ink/80">
            <li>
              1. Tell us your injury type and date — we pick a phase from
              published rehab guidelines.
            </li>
            <li>
              2. Each day, tap through your phase-appropriate exercises and log
              pain + swelling.
            </li>
            <li>
              3. Run self-tests with pass/fail criteria pulled from sports
              medicine research.
            </li>
            <li>
              4. When you hit the criteria, the app suggests advancing to the
              next phase.
            </li>
          </ol>
          <p className="mt-4 text-xs text-ink/50">
            This is not medical advice. If you suspect a fracture, you have new
            red-flag symptoms, or you're post-surgery, follow your surgeon's
            instructions first.
          </p>
          <PrimaryButton onClick={() => setStep("injury")}>
            Let's go
          </PrimaryButton>
        </Card>
      ) : null}

      {step === "injury" ? (
        <Card>
          <h2 className="text-lg font-semibold">What kind of injury?</h2>
          <div className="mt-4 space-y-2">
            <Choice
              selected={injury === "lateral"}
              title="Lateral ankle sprain"
              sub="The standard 'rolled ankle' — outer ankle ligaments (ATFL/CFL). Most common."
              icon={<LateralSprainIcon className="h-20 w-20" />}
              onClick={() => setInjury("lateral")}
            />
            <Choice
              selected={injury === "highAnkle"}
              title="High ankle sprain (syndesmotic)"
              sub="Pain above the ankle, often from a twisting injury in sport. Slower to heal."
              icon={<HighAnkleSprainIcon className="h-20 w-20" />}
              onClick={() => setInjury("highAnkle")}
            />
            <Choice
              selected={injury === "postSurgical"}
              title="Post-surgical or fracture"
              sub="Brostrom repair, ORIF, or healing fracture. Strict weight-bearing rules."
              icon={<PostSurgicalIcon className="h-20 w-20" />}
              onClick={() => setInjury("postSurgical")}
            />
          </div>
          <PrimaryButton
            onClick={() => setStep("date")}
            disabled={!injury}
          >
            Continue
          </PrimaryButton>
        </Card>
      ) : null}

      {step === "date" ? (
        <Card>
          <h2 className="text-lg font-semibold">When did it happen?</h2>
          <p className="mt-1 text-sm text-ink/60">
            Date of injury, or for post-op, the date of your surgery.
          </p>
          <input
            type="date"
            value={date}
            max={todayISO()}
            onChange={(e) => setDate(e.target.value)}
            className="mt-4 w-full rounded-xl border border-ink/10 bg-bone px-4 py-3 text-base"
          />
          <PrimaryButton onClick={() => setStep("side")}>
            Continue
          </PrimaryButton>
        </Card>
      ) : null}

      {step === "side" ? (
        <Card>
          <h2 className="text-lg font-semibold">Which ankle?</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              onClick={() => setSide("L")}
              className={clsx(
                "rounded-2xl border-2 px-4 py-6 text-center font-medium transition",
                side === "L"
                  ? "border-mint-500 bg-mint-50"
                  : "border-ink/10 hover:border-mint-300",
              )}
            >
              Left
            </button>
            <button
              onClick={() => setSide("R")}
              className={clsx(
                "rounded-2xl border-2 px-4 py-6 text-center font-medium transition",
                side === "R"
                  ? "border-mint-500 bg-mint-50"
                  : "border-ink/10 hover:border-mint-300",
              )}
            >
              Right
            </button>
          </div>
          <PrimaryButton
            disabled={!side}
            onClick={() => setStep("ottawa")}
          >
            Continue
          </PrimaryButton>
        </Card>
      ) : null}

      {step === "ottawa" ? (
        <Card>
          <h2 className="text-lg font-semibold">Safety screen</h2>
          <p className="mt-1 text-sm text-ink/60">
            Ottawa Ankle Rules — a validated screen for ankle fractures. Press
            each spot firmly with your thumb and answer honestly.
          </p>
          <div className="mt-4 space-y-3">
            {ottawaQuestions.map((q, i) => {
              const Icon = ottawaIcons[i];
              return (
                <div
                  key={i}
                  className="rounded-xl border border-ink/10 p-3"
                >
                  <div className="flex gap-3">
                    <div className="flex-shrink-0">
                      <Icon className="h-20 w-20" />
                    </div>
                    <p className="text-sm leading-snug">{q}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <YesNo
                      selected={ottawa[i] === true}
                      label="Yes"
                      onClick={() =>
                        setOttawa((a) => {
                          const n = [...a];
                          n[i] = true;
                          return n;
                        })
                      }
                      tone="warn"
                    />
                    <YesNo
                      selected={ottawa[i] === false}
                      label="No"
                      onClick={() =>
                        setOttawa((a) => {
                          const n = [...a];
                          n[i] = false;
                          return n;
                        })
                      }
                      tone="ok"
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <PrimaryButton
            disabled={!allOttawaAnswered}
            onClick={() => setStep("gate")}
          >
            Continue
          </PrimaryButton>
        </Card>
      ) : null}

      {step === "gate" ? (
        anyOttawaPositive ? (
          <Card tone="warn">
            <h2 className="text-lg font-semibold text-coral-600">
              Get imaging first
            </h2>
            <p className="mt-2 text-sm text-ink/80">
              You answered yes to at least one Ottawa Ankle Rule. Those
              questions are designed to catch occult fractures. Before starting
              any rehab plan, get an X-ray — your doctor or urgent care can
              clear you, then come back.
            </p>
            <p className="mt-3 text-xs text-ink/50">
              You can still continue with the app and acknowledge you'll seek
              imaging soon — but the plan assumes there is no fracture.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setStep("ottawa")}
                className="flex-1 rounded-xl border border-ink/10 px-4 py-3 text-sm font-medium"
              >
                Re-check
              </button>
              <button
                onClick={() => finish(false)}
                className="flex-1 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white"
              >
                Continue anyway
              </button>
            </div>
          </Card>
        ) : (
          <Card>
            <h2 className="text-lg font-semibold text-mint-700">All clear</h2>
            <p className="mt-2 text-sm text-ink/80">
              No red-flag findings. You're ready to start your plan.
            </p>
            <PrimaryButton onClick={() => finish(true)}>
              Start my plan
            </PrimaryButton>
          </Card>
        )
      ) : null}
    </div>
  );
}

function Card({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone?: "warn";
}) {
  return (
    <section
      className={clsx(
        "rounded-2xl p-5 shadow-soft",
        tone === "warn"
          ? "border border-coral-400/30 bg-coral-400/5"
          : "bg-white",
      )}
    >
      {children}
    </section>
  );
}

function Choice({
  title,
  sub,
  selected,
  onClick,
  icon,
}: {
  title: string;
  sub: string;
  selected: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition",
        selected
          ? "border-mint-500 bg-mint-50"
          : "border-ink/10 hover:border-mint-300",
      )}
    >
      {icon ? <div className="flex-shrink-0">{icon}</div> : null}
      <div className="min-w-0 flex-1">
        <div className="font-medium">{title}</div>
        <div className="mt-0.5 text-xs text-ink/60">{sub}</div>
      </div>
    </button>
  );
}

function YesNo({
  label,
  selected,
  onClick,
  tone,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  tone: "ok" | "warn";
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "flex-1 rounded-lg border-2 px-3 py-2 text-sm font-medium transition",
        selected && tone === "ok" && "border-mint-500 bg-mint-50 text-mint-700",
        selected &&
          tone === "warn" &&
          "border-coral-500 bg-coral-400/10 text-coral-600",
        !selected && "border-ink/10 text-ink/60 hover:border-ink/30",
      )}
    >
      {label}
    </button>
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        "mt-5 w-full rounded-xl bg-mint-500 px-4 py-3 text-base font-semibold text-white shadow-soft transition",
        disabled ? "cursor-not-allowed opacity-40" : "hover:bg-mint-600",
      )}
    >
      {children}
    </button>
  );
}
