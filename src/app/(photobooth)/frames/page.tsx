"use client";

import Link from "next/link";
import { useState } from "react";
import { FramePicker } from "@/components/FramePicker";
import { MachineScreen } from "@/components/MachineScreen";
import { PhotoStrip, type StripOutput } from "@/components/PhotoStrip";
import { useBooth } from "@/components/BoothProvider";

export default function FramesPage() {
  const { state, chooseFrame } = useBooth();
  const [output, setOutput] = useState<StripOutput | null>(null);
  const frame = state.selectedFrame;
  const ready = !!frame && output?.photos === state.capturedPhotos && output?.filter === state.selectedFilter && output?.frameUrl === frame.imageUrl;

  return (
    <MachineScreen title="Pick a frame">
      <div className="grid flex-1 items-start gap-8 md:grid-cols-[auto_minmax(0,1fr)]">
        <div className="mx-auto w-[clamp(110px,13vh,180px)]">
          {frame ? (
            <PhotoStrip photos={state.capturedPhotos} frame={frame} filter={state.selectedFilter} capturedAt={state.capturedAt} complete onRendered={setOutput} />
          ) : (
            <PhotoStrip photos={state.capturedPhotos} filter={state.selectedFilter} />
          )}
        </div>
        <div className="min-w-0">
          <p className="mb-5 text-xs font-bold uppercase tracking-[.2em] text-black/55">Choose a frame for your strip</p>
          <FramePicker selected={frame} onSelect={chooseFrame} />
          <div className="mt-4 flex flex-wrap items-center gap-5">
            {ready ? (
              <Link href="/result" className="pill-button">Print my strip</Link>
            ) : (
              <button type="button" disabled className="pill-button">{frame ? "Preparing preview…" : "Pick a frame first"}</button>
            )}
            <Link href="/filter" className="text-xs text-black/60 underline hover:text-black">Start over</Link>
          </div>
        </div>
      </div>
    </MachineScreen>
  );
}
