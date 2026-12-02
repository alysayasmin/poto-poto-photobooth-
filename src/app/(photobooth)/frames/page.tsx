"use client";

import { Satisfy } from "next/font/google";
import Link from "next/link";
import { useState } from "react";
import { FramePicker } from "@/components/FramePicker";
import { PhotoStrip, type StripOutput } from "@/components/PhotoStrip";
import { useBooth } from "@/components/BoothProvider";

const script = Satisfy({ weight: "400", subsets: ["latin"], display: "swap" });

export default function FramesPage() {
  const { state, chooseFrame } = useBooth();
  const [output, setOutput] = useState<StripOutput | null>(null);
  const frame = state.selectedFrame;
  const ready = !!frame && output?.photos === state.capturedPhotos && output?.filter === state.selectedFilter && output?.frameUrl === frame.imageUrl;

  return (
    <main className="machine-wood flex min-h-screen items-center justify-center p-4 sm:p-8 lg:p-[5.5vw]">
      <section className="grid w-full max-w-[1700px] items-center gap-8 rounded-[32px] bg-[#dedede] p-5 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-[4vw] md:rounded-[48px] md:px-[6vw] md:py-10">
        {/* Strip preview: the four photos with the chosen frame */}
        {/* A framed strip is 720x4048, so size it by height to keep it on screen. */}
        <div className={`mx-auto flex justify-center ${frame ? "w-[calc(min(45vh,560px)*720/4048)] md:w-[calc(min(72vh,780px)*720/4048)]" : "w-[min(220px,60vw)] md:w-[clamp(170px,24vh,260px)]"}`}>
          {frame ? (
            <PhotoStrip photos={state.capturedPhotos} frame={frame} filter={state.selectedFilter} capturedAt={state.capturedAt} complete onRendered={setOutput} />
          ) : (
            <PhotoStrip photos={state.capturedPhotos} filter={state.selectedFilter} />
          )}
        </div>

        <div className="min-w-0">
          <h1 className={`${script.className} mb-8 text-[clamp(2.5rem,5vw,5.25rem)] leading-[1.15] text-[#d10a0a]`}>
            Now pick a frame
          </h1>
          <FramePicker selected={frame} onSelect={chooseFrame} />
          <p className="my-8 max-w-[550px] text-base leading-relaxed text-black/70">
            Tap a frame to preview it on your strip. Your photos keep the filter you chose.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            {ready ? (
              <Link href="/result" className="pill-button pill-button--lg">Print my strip</Link>
            ) : (
              <button type="button" disabled className="pill-button pill-button--lg">{frame ? "Preparing preview…" : "Pick a frame first"}</button>
            )}
            <Link href="/filter" className="text-sm text-black/60 underline hover:text-black">Start over</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
