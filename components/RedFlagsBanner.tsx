"use client";

import { useState } from "react";

export default function RedFlagsBanner() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-coral-400/30 bg-coral-400/10 px-4 py-2 text-sm font-medium text-coral-600 hover:bg-coral-400/20"
      >
        <span className="flex items-center gap-2">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-4 w-4"
          >
            <path d="M12 9v4m0 4h.01" strokeLinecap="round" />
            <path
              d="M10.3 3.86 1.82 18a2 2 0 0 0 1.7 3h16.96a2 2 0 0 0 1.7-3L13.7 3.86a2 2 0 0 0-3.4 0Z"
              strokeLinejoin="round"
            />
          </svg>
          Red flags — when to see a doctor
        </span>
        <span className="text-xs text-coral-500">tap to view</span>
      </button>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-w-md rounded-2xl bg-white p-6 shadow-soft"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-coral-600">
              Stop and seek care if you have…
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink/80">
              <li>
                <b>Bone pain</b> at the bottom of either malleolus, the navicular,
                or the base of the 5th metatarsal — Ottawa Ankle Rules positive.
              </li>
              <li>
                <b>Inability to bear weight 4 steps</b> immediately after injury
                and after rest.
              </li>
              <li>
                <b>Increasing, severe, or unrelenting pain</b> not improved by rest,
                ice, or elevation.
              </li>
              <li>
                <b>New calf pain or swelling</b>, shortness of breath, or chest
                pain — possible DVT/PE, go to ER.
              </li>
              <li>
                <b>Numbness, blue/white toes, or a foot you cannot feel</b> —
                possible nerve or vascular problem.
              </li>
              <li>
                <b>Fever, drainage, or expanding redness</b> over a surgical site.
              </li>
              <li>
                <b>Obvious deformity</b> or a popping sensation followed by
                inability to bear weight.
              </li>
            </ul>
            <button
              onClick={() => setOpen(false)}
              className="mt-5 w-full rounded-xl bg-ink py-2.5 text-sm font-medium text-white"
            >
              Got it
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
