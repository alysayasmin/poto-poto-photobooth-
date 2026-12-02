"use client";

import Link from "next/link";
import { useState } from "react";
import { useBooth } from "@/components/BoothProvider";
import { MachineScreen } from "@/components/MachineScreen";
import { PhotoStrip, type StripOutput } from "@/components/PhotoStrip";
import { PHOTO_FILTERS, type PhotoFilter } from "@/lib/photo-filters";

export default function FilterPage() {
  const { state, chooseFilter } = useBooth();
  const [output, setOutput] = useState<StripOutput | null>(null);
  const ready = output?.photos === state.capturedPhotos && output?.filter === state.selectedFilter && output?.frameUrl === state.selectedFrame?.imageUrl;

  return (
    <MachineScreen title="Pick a filter" step="03 / 04 · Filter">
      <div className="grid flex-1 items-start gap-8 md:grid-cols-[auto_minmax(0,1fr)]">
        <div className="mx-auto w-[min(200px,22vh)] md:w-[min(220px,24vh)]">
          <PhotoStrip photos={state.capturedPhotos} frame={state.selectedFrame} filter={state.selectedFilter} capturedAt={state.capturedAt} complete onRendered={setOutput} />
        </div>
        <div>
          <div className="flex flex-wrap gap-3" role="group" aria-label="Photo filter">
            {(Object.keys(PHOTO_FILTERS) as PhotoFilter[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => chooseFilter(key)}
                aria-pressed={state.selectedFilter === key}
                className={`border-2 px-4 py-3 text-xs font-bold uppercase tracking-[.16em] transition ${state.selectedFilter === key ? "border-black bg-black text-white" : "border-black/25 hover:border-black"}`}
              >
                {PHOTO_FILTERS[key].label}
              </button>
            ))}
          </div>
          <p className="my-6 text-sm text-black/60">Filters change your photos only. Your frame stays in its original colors.</p>
          {ready ? (
            <Link href="/result" className="screen-button inline-block">Print my strip</Link>
          ) : (
            <button type="button" disabled className="screen-button">Preparing preview…</button>
          )}
          <Link href="/frames" className="mt-6 block text-xs text-black/60 underline hover:text-black">Choose another frame and start again</Link>
        </div>
      </div>
    </MachineScreen>
  );
}
