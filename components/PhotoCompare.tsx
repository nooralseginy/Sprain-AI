"use client";

import { useEffect, useRef, useState } from "react";
import { loadPhoto } from "@/lib/storage";

export default function PhotoCompare({
  leftId,
  rightId,
  leftLabel,
  rightLabel,
}: {
  leftId: string;
  rightId: string;
  leftLabel: string;
  rightLabel: string;
}) {
  const [leftUrl, setLeftUrl] = useState<string | null>(null);
  const [rightUrl, setRightUrl] = useState<string | null>(null);
  const [pos, setPos] = useState(50);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let revokes: string[] = [];
    let cancelled = false;
    Promise.all([loadPhoto(leftId), loadPhoto(rightId)]).then(([a, b]) => {
      if (cancelled) return;
      if (a) {
        const u = URL.createObjectURL(a);
        revokes.push(u);
        setLeftUrl(u);
      }
      if (b) {
        const u = URL.createObjectURL(b);
        revokes.push(u);
        setRightUrl(u);
      }
    });
    return () => {
      cancelled = true;
      revokes.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [leftId, rightId]);

  return (
    <div className="space-y-2">
      <div
        ref={wrapRef}
        className="relative aspect-square w-full overflow-hidden rounded-2xl bg-ink/5"
      >
        {leftUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={leftUrl}
            alt={leftLabel}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
        {rightUrl ? (
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ width: `${pos}%` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={rightUrl}
              alt={rightLabel}
              className="h-full w-[100vw] max-w-none object-cover"
              style={{ width: wrapRef.current?.clientWidth ?? 400 }}
            />
          </div>
        ) : null}
        <div
          className="pointer-events-none absolute top-0 h-full w-0.5 bg-white shadow"
          style={{ left: `calc(${pos}% - 1px)` }}
        />
        <div className="absolute left-2 top-2 rounded-md bg-ink/70 px-2 py-0.5 text-xs text-white">
          {rightLabel}
        </div>
        <div className="absolute right-2 top-2 rounded-md bg-ink/70 px-2 py-0.5 text-xs text-white">
          {leftLabel}
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        className="w-full"
        aria-label="Compare slider"
      />
    </div>
  );
}
