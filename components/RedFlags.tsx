"use client";

import { useRef } from "react";

export default function RedFlags({ className = "row font-semibold text-alert" }: { className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button onClick={() => ref.current?.showModal()} className={className}>
        When to stop and see a doctor
      </button>
      <dialog ref={ref} onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }} className="m-auto w-[min(92vw,30rem)] rounded-3xl bg-paper p-0 text-ink">
        <div className="max-h-[85dvh] overflow-y-auto p-7">
          <h2 className="text-2xl font-bold tracking-[-0.02em] text-alert">Stop and seek care if you have…</h2>
          <ul className="mt-5 space-y-3.5 leading-relaxed">
            <li><b>Bone pain</b> at the bottom of either malleolus, the navicular, or the base of the 5th metatarsal — Ottawa Ankle Rules positive.</li>
            <li><b>Inability to bear weight 4 steps</b> immediately after injury and after rest.</li>
            <li><b>Increasing, severe, or unrelenting pain</b> not improved by rest, ice, or elevation.</li>
            <li><b>New calf pain or swelling</b>, shortness of breath, or chest pain — possible DVT/PE, go to ER.</li>
            <li><b>Numbness, blue/white toes, or a foot you cannot feel</b> — possible nerve or vascular problem.</li>
            <li><b>Fever, drainage, or expanding redness</b> over a surgical site.</li>
            <li><b>Obvious deformity</b> or a popping sensation followed by inability to bear weight.</li>
          </ul>
          <button onClick={() => ref.current?.close()} className="btn btn-quiet mt-7">Close</button>
        </div>
      </dialog>
    </>
  );
}
