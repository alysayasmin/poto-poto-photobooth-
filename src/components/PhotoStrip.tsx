"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { PHOTO_COUNT } from "@/lib/booth-state";
import { composeStrip, detectFrameSlots } from "@/lib/compose-strip";
import type { FrameItem } from "@/lib/frame-layout";
import { DEFAULT_FILTER, PHOTO_FILTERS, type PhotoFilter } from "@/lib/photo-filters";

export type StripOutput = { url: string; photos: string[]; frameUrl?: string; filter: PhotoFilter };

type PhotoStripProps = {
  photos: string[];
  /** true: render the final framed PNG on a canvas; false: plain thumbnails. */
  complete?: boolean;
  frame?: FrameItem | null;
  filter?: PhotoFilter;
  capturedAt?: string | null;
  onRendered?: (output: StripOutput) => void;
};

function loadImage(src: string, crossOrigin = false) {
  const image = new Image();
  if (crossOrigin) image.crossOrigin = "anonymous";
  image.src = src;
  return image;
}

export function PhotoStrip({ photos, complete = false, frame, filter = DEFAULT_FILTER, capturedAt, onRendered }: PhotoStripProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rendered, setRendered] = useState<StripOutput | null>(null);
  const [error, setError] = useState<{ message: string; filter: PhotoFilter } | null>(null);
  const ready = rendered?.photos === photos && rendered?.frameUrl === frame?.imageUrl && rendered?.filter === filter;

  useEffect(() => {
    if (!complete || photos.length !== PHOTO_COUNT) return;
    let cancelled = false;

    async function render() {
      try {
        const images = photos.map((src) => loadImage(src));
        const overlay = frame ? loadImage(frame.imageUrl, true) : null;
        await Promise.all([...images.map((image) => image.decode()), overlay?.decode(), document.fonts?.ready]);
        if (cancelled || !canvasRef.current) return;

        const ctx = canvasRef.current.getContext("2d");
        if (!ctx) throw new Error("Canvas is unavailable in this browser.");
        const slots = (overlay && detectFrameSlots(overlay)) || undefined;
        const date = capturedAt ? new Date(capturedAt) : new Date();
        composeStrip(ctx, images, overlay, filter, date, slots, getComputedStyle(document.body).fontFamily);

        const output = { url: canvasRef.current.toDataURL("image/png"), photos, frameUrl: frame?.imageUrl, filter };
        setError(null);
        setRendered(output);
        onRendered?.(output);
      } catch (error) {
        if (cancelled) return;
        const message = error instanceof Error && error.message.includes("photo filters")
          ? error.message
          : "Could not render your strip. Check the connection or choose another frame.";
        setError({ message, filter });
      }
    }

    void render();
    return () => { cancelled = true; };
  }, [complete, photos, frame, filter, capturedAt, onRendered]);

  if (complete) {
    return (
      <div className="photo-strip-output w-full max-w-[280px]">
        {!ready && (
          <p role="status" className="mb-2 text-xs opacity-70">
            {error?.filter === filter ? error.message : "Preparing your strip…"}
          </p>
        )}
        <canvas
          ref={canvasRef}
          style={{ visibility: ready ? "visible" : "hidden" }}
          className="h-auto w-full border border-black bg-[#f4f2ec] shadow-lg"
          aria-label="Your four-photo strip with selected frame and filter"
        />
      </div>
    );
  }

  return (
    <div className="w-full border border-black bg-[#111] p-3 shadow-[inset_0_0_18px_#000]">
      <div className="mb-3 flex items-center justify-between text-[9px] font-bold uppercase tracking-[.2em] text-white/60">
        <span>Photo strip</span>
        <span>{photos.length}/{PHOTO_COUNT}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {Array.from({ length: PHOTO_COUNT }, (_, index) => (
          <div key={index} className="photo-grain relative aspect-[2/3] overflow-hidden border border-white/15 bg-[#242424]">
            {photos[index] ? (
              <img src={photos[index]} alt={`Captured photo ${index + 1}`} style={{ filter: PHOTO_FILTERS[filter].css }} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center text-xs font-bold tracking-[.2em] text-white/25">
                PHOTO {String(index + 1).padStart(2, "0")}
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-xs font-bold lowercase tracking-[.08em] text-white">poto-poto</p>
    </div>
  );
}
