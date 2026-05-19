"use client";

import type {
  PhotoAnalysis,
  PhotoAnalysisContext,
} from "./schema";

export type AiStatus = { enabled: boolean };

let cachedStatus: AiStatus | null = null;
let inflightStatus: Promise<AiStatus> | null = null;

export async function getAiStatus(): Promise<AiStatus> {
  if (cachedStatus) return cachedStatus;
  if (inflightStatus) return inflightStatus;
  inflightStatus = (async () => {
    try {
      const res = await fetch("/api/ai/status", { cache: "no-store" });
      if (!res.ok) return { enabled: false };
      const json = (await res.json()) as AiStatus;
      cachedStatus = json;
      return json;
    } catch {
      return { enabled: false };
    } finally {
      inflightStatus = null;
    }
  })();
  return inflightStatus;
}

export type AnalyzeResult =
  | { ok: true; analysis: PhotoAnalysis }
  | { ok: false; error: string; retryable: boolean };

export async function analyzePhoto(
  imageBlob: Blob,
  context: PhotoAnalysisContext,
  priorBlob: Blob | null,
): Promise<AnalyzeResult> {
  try {
    const [primary, prior] = await Promise.all([
      downsampleToJpeg(imageBlob),
      priorBlob ? downsampleToJpeg(priorBlob) : Promise.resolve(null),
    ]);

    const res = await fetch("/api/ai/photo-analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        imageBase64: primary.base64,
        mediaType: primary.mediaType,
        priorImageBase64: prior?.base64,
        priorMediaType: prior?.mediaType,
        context: {
          ...context,
          hasPriorPhoto: Boolean(prior),
        },
      }),
    });

    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        retryable?: boolean;
      };
      return {
        ok: false,
        error: body.error ?? `Request failed (${res.status})`,
        retryable: body.retryable ?? res.status >= 500,
      };
    }

    const json = (await res.json()) as { analysis: PhotoAnalysis };
    return { ok: true, analysis: json.analysis };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Network error — check your connection.",
      retryable: true,
    };
  }
}

type DownsampledImage = {
  base64: string;
  mediaType: "image/jpeg";
};

async function downsampleToJpeg(blob: Blob): Promise<DownsampledImage> {
  const MAX_EDGE = 1280;
  const QUALITY = 0.85;

  const bitmap = await blobToBitmap(blob);
  const { width, height } = scaleToFit(bitmap.width, bitmap.height, MAX_EDGE);

  const canvas =
    typeof OffscreenCanvas !== "undefined"
      ? new OffscreenCanvas(width, height)
      : (() => {
          const c = document.createElement("canvas");
          c.width = width;
          c.height = height;
          return c;
        })();

  const ctx = (canvas as HTMLCanvasElement | OffscreenCanvas).getContext(
    "2d",
  ) as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.drawImage(bitmap as CanvasImageSource, 0, 0, width, height);

  const jpegBlob = await canvasToBlob(canvas, QUALITY);
  const buffer = await jpegBlob.arrayBuffer();
  const base64 = arrayBufferToBase64(buffer);
  return { base64, mediaType: "image/jpeg" };
}

async function blobToBitmap(blob: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(blob);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode image"));
    };
    img.src = url;
  });
}

function scaleToFit(
  w: number,
  h: number,
  maxEdge: number,
): { width: number; height: number } {
  const longEdge = Math.max(w, h);
  if (longEdge <= maxEdge) return { width: w, height: h };
  const scale = maxEdge / longEdge;
  return { width: Math.round(w * scale), height: Math.round(h * scale) };
}

async function canvasToBlob(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  quality: number,
): Promise<Blob> {
  if ("convertToBlob" in canvas) {
    return canvas.convertToBlob({ type: "image/jpeg", quality });
  }
  return new Promise((resolve, reject) => {
    (canvas as HTMLCanvasElement).toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas toBlob failed"))),
      "image/jpeg",
      quality,
    );
  });
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(
      null,
      Array.from(bytes.subarray(i, i + chunkSize)),
    );
  }
  return btoa(binary);
}
