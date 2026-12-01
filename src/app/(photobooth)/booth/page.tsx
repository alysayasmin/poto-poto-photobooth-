"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Camera } from "@/components/Camera";
import { CaptureButton } from "@/components/CaptureButton";
import { Countdown } from "@/components/Countdown";
import { PhotoStrip } from "@/components/PhotoStrip";
import { MachineScreen } from "@/components/MachineScreen";

import { useBooth } from "@/components/BoothProvider";

const TOTAL_PHOTOS = 4;

export default function BoothPage() {
  const { state, addPhoto } = useBooth();
  const photos = state.capturedPhotos;
  const active = useRef(true);
  const capturing = useRef(false);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [countdown, setCountdown] = useState<number | "FLASH" | null>(null);
  const [isCounting, setIsCounting] = useState(false);
  const complete = photos.length === TOTAL_PHOTOS;

  function snapPhoto() {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || !video.videoWidth) return;

    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 900;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sourceRatio = video.videoWidth / video.videoHeight;
    const targetRatio = canvas.width / canvas.height;
    let sx = 0, sy = 0, sw = video.videoWidth, sh = video.videoHeight;
    if (sourceRatio > targetRatio) {
      sw = video.videoHeight * targetRatio;
      sx = (video.videoWidth - sw) / 2;
    } else {
      sh = video.videoWidth / targetRatio;
      sy = (video.videoHeight - sh) / 2;
    }

    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    addPhoto(canvas.toDataURL("image/jpeg", 0.92));
  }

  async function handleCapture() {
    if (capturing.current || complete || !videoRef.current?.srcObject || videoRef.current.readyState < 2) return;
    capturing.current = true;
    setIsCounting(true);
    for (const value of [3, 2, 1]) {
      if (!active.current) return;
      setCountdown(value);
      await new Promise((resolve) => window.setTimeout(resolve, 800));
    }
    if (!active.current) return;
    setCountdown("FLASH");
    snapPhoto();
    await new Promise((resolve) => window.setTimeout(resolve, 220));
    if (!active.current) return;
    setCountdown(null);
    setIsCounting(false);
    capturing.current = false;
  }

  return (
    <MachineScreen title="Look here" step={`02 / 04 · Shot ${Math.min(photos.length + 1, TOTAL_PHOTOS)} of ${TOTAL_PHOTOS}`}>
      <div className="grid flex-1 gap-6 md:grid-cols-[minmax(0,1fr)_200px] md:items-start lg:grid-cols-[minmax(0,1fr)_230px]">
        <div>
          <div className="relative mx-auto max-w-[min(100%,calc((100vh-260px)*4/3))]">
            <Camera videoRef={videoRef} disabled={complete} />
            <Countdown value={countdown} />
          </div>
          <div className="mt-5 flex flex-col items-center gap-3">
            <CaptureButton onClick={handleCapture} disabled={isCounting || complete} remaining={TOTAL_PHOTOS - photos.length} />
            <p className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-[10px] font-bold uppercase tracking-[.2em] text-black/50">
              <span>4 shots</span><span>3 sec timer</span><span>Frame: {state.selectedFrame?.name}</span>
            </p>
            <Link href="/frames" className="text-xs underline text-black/60 hover:text-black">Choose another frame</Link>
          </div>
        </div>
        <aside className="mx-auto w-full max-w-[230px]">
          <PhotoStrip photos={photos} />
        </aside>
      </div>
    </MachineScreen>
  );
}
