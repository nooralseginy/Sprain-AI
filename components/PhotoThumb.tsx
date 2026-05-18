"use client";

import { useEffect, useState } from "react";
import { loadPhoto } from "@/lib/storage";

export default function PhotoThumb({
  id,
  className,
  alt = "Ankle photo",
}: {
  id?: string;
  className?: string;
  alt?: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let revoke: string | null = null;
    let cancelled = false;
    if (!id) {
      setUrl(null);
      return;
    }
    loadPhoto(id).then((blob) => {
      if (cancelled || !blob) return;
      const objectUrl = URL.createObjectURL(blob);
      revoke = objectUrl;
      setUrl(objectUrl);
    });
    return () => {
      cancelled = true;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [id]);
  if (!id) {
    return (
      <div
        className={
          "flex items-center justify-center rounded-xl bg-ink/5 text-xs text-ink/40 " +
          (className ?? "")
        }
      >
        No photo
      </div>
    );
  }
  if (!url) {
    return <div className={"animate-pulse rounded-xl bg-ink/10 " + (className ?? "")} />;
  }
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={url}
      alt={alt}
      className={"rounded-xl object-cover " + (className ?? "")}
    />
  );
}
