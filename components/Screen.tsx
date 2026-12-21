"use client";

import Link from "next/link";
import Nav from "./Nav";

/** Phase colour on top (left on wide screens), plain page below (right). */
export default function Screen({
  phase,
  field,
  back,
  children,
}: {
  phase: number;
  field: React.ReactNode;
  back?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <div data-phase={phase} className="flex min-h-dvh flex-col lg:grid lg:grid-cols-[minmax(400px,5fr)_7fr]">
      <header className="field px-6 pb-8 pt-[max(18px,env(safe-area-inset-top))] lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto lg:px-12 lg:py-10">
        <div className="mx-auto flex w-full max-w-xl items-center justify-between">
          {back ? (
            <Link href={back.href} className="-ml-2 flex min-h-[44px] items-center gap-1 pr-3 font-semibold">
              <Chevron className="h-5 w-5 rotate-180" />
              {back.label}
            </Link>
          ) : (
            <span className="flex min-h-[44px] items-center text-[17px] font-bold tracking-[-0.02em]">Sprain.AI</span>
          )}
          <Link href="/settings" aria-label="Settings" className="-mr-3 grid h-11 w-11 place-items-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-6 w-6" aria-hidden="true">
              <path d="M4 8h9m5 0h2M4 16h2m5 0h9" />
              <circle cx="15.5" cy="8" r="2.5" />
              <circle cx="8.5" cy="16" r="2.5" />
            </svg>
          </Link>
        </div>
        <div className="mx-auto w-full max-w-xl lg:my-auto">{field}</div>
      </header>
      <div className="min-w-0 flex-1 bg-paper">
        <Nav />
        <main className="mx-auto max-w-xl px-6 pb-32 pt-8 lg:pb-16 lg:pt-10">
          {children}
          <p className="mt-14 text-sm leading-relaxed text-muted">
            Sprain.AI is an educational tool, not a substitute for in-person
            medical care. If you have new red-flag symptoms, see a clinician.
          </p>
        </main>
      </div>
    </div>
  );
}

export function Loading() {
  return <div className="grid min-h-dvh place-items-center text-muted">Loading…</div>;
}

export function Chevron({ className = "h-5 w-5 text-muted" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m8 5 5 5-5 5" />
    </svg>
  );
}

export function Tick({ on, className = "h-7 w-7" }: { on: boolean; className?: string }) {
  return (
    <span className={`grid flex-none place-items-center rounded-full transition ${className} ${on ? "bg-field text-onfield" : "border-2 border-muted/50"}`} aria-hidden="true">
      {on ? (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-[60%] w-[60%]">
          <path d="m4 11 4 4 8-9" />
        </svg>
      ) : null}
    </span>
  );
}
