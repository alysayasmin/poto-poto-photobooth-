"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera } from "@/components/Camera";
import { Countdown } from "@/components/Countdown";
import { useBooth } from "@/components/BoothProvider";
import { PHOTO_COUNT } from "@/lib/booth-state";
import { PHOTO_FILTERS } from "@/lib/photo-filters";

// Each photo is a 4x6 portrait (2:3).
const PHOTO_WIDTH = 800;
const PHOTO_HEIGHT = 1200;
const COUNT_STEP_MS = 1000;
const FLASH_MS = 250;
const BETWEEN_SHOTS_MS = 1200;

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export default function BoothPage() {
  const { state, addPhoto } = useBooth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [countdown, setCountdown] = useState<number | "FLASH" | null>(null);
  const [shot, setShot] = useState(state.capturedPhotos.length);
  const startCount = useRef(state.capturedPhotos.length);

  const snapPhoto = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || !video.videoWidth) return null;
    const canvas = document.createElement("canvas");
    canvas.width = PHOTO_WIDTH;
    canvas.height = PHOTO_HEIGHT;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    // Centre-crop the video to 2:3, matching the object-cover preview.
    const targetRatio = PHOTO_WIDTH / PHOTO_HEIGHT;
    let sx = 0, sy = 0, sw = video.videoWidth, sh = video.videoHeight;
    if (sw / sh > targetRatio) { sw = sh * targetRatio; sx = (video.videoWidth - sw) / 2; }
    else { sh = sw / targetRatio; sy = (video.videoHeight - sh) / 2; }
    ctx.translate(PHOTO_WIDTH, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, PHOTO_WIDTH, PHOTO_HEIGHT);
    return canvas.toDataURL("image/jpeg", 0.9);
  }, []);

  // Runs the whole session automatically once the camera is live.
  useEffect(() => {
    if (!cameraReady) return;
    let cancelled = false;
    (async () => {
      await wait(800);
      for (let index = startCount.current; index < PHOTO_COUNT; index++) {
        if (cancelled) return;
        setShot(index);
        for (const value of [3, 2, 1]) {
          if (cancelled) return;
          setCountdown(value);
          await wait(COUNT_STEP_MS);
        }
        if (cancelled) return;
        const photo = snapPhoto();
        setCountdown("FLASH");
        await wait(FLASH_MS);
        if (cancelled) return;
        setCountdown(null);
        if (!photo) return;
        // The 4th photo moves the guard on to frame selection.
        if (index === PHOTO_COUNT - 1) await wait(400);
        if (cancelled) return;
        addPhoto(photo);
        if (index < PHOTO_COUNT - 1) await wait(BETWEEN_SHOTS_MS);
      }
    })();
    return () => { cancelled = true; setCountdown(null); };
  }, [cameraReady, snapPhoto, addPhoto]);

  return (
    <main className="machine-wood flex min-h-screen items-center justify-center p-4 sm:p-8">
      <div className="relative aspect-[2/3] h-[min(88vh,calc((100vw-2rem)*1.5))] rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,.5)] md:rounded-[40px]">
        <Camera videoRef={videoRef} filter={PHOTO_FILTERS[state.selectedFilter].css} onReady={() => setCameraReady(true)}>
          <Countdown value={countdown} />
          {cameraReady && (
            <span className="absolute left-1/2 top-5 z-20 -translate-x-1/2 rounded-full bg-black/60 px-4 py-1.5 text-sm font-semibold text-white" aria-live="polite">
              Photo {Math.min(shot + 1, PHOTO_COUNT)} of {PHOTO_COUNT}
            </span>
          )}
        </Camera>
      </div>
    </main>
  );
}
