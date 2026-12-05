"use client";

/* eslint-disable @next/next/no-img-element */

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useBooth } from "@/components/BoothProvider";
import { PhotoStrip, type StripOutput } from "@/components/PhotoStrip";

/** Saves the composed strip as a PNG file named after the capture time. */
async function downloadStrip(dataUrl: string, capturedAt: string | null) {
  const blob = await (await fetch(dataUrl)).blob();
  const stamp = (capturedAt ? new Date(capturedAt) : new Date()).toISOString().slice(0, 19).replace(/[T:]/g, "-");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `poto-poto-${stamp}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ResultPage() {
  const { state, retake } = useBooth();
  const router = useRouter();
  const [output, setOutput] = useState<StripOutput | null>(null);
  const ready = output?.photos === state.capturedPhotos && output?.filter === state.selectedFilter && output?.frameUrl === state.selectedFrame?.imageUrl;

  return (
    <main className="result-page booth-wall flex min-h-screen flex-col items-center px-4 py-6 text-white">
      {/* Renders the final PNG off-screen; the visible strip below uses its output. */}
      <div className="hidden" aria-hidden="true">
        <PhotoStrip photos={state.capturedPhotos} frame={state.selectedFrame} filter={state.selectedFilter} capturedAt={state.capturedAt} complete onRendered={setOutput} />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center py-6">
        {/* Plate */}
        <div className="chrome-plate relative mb-3 px-8 py-3 text-center text-[#1b1b1b] sm:px-10">
          <i className="screw left-1.5 top-1.5" /><i className="screw right-1.5 top-1.5" />
          <i className="screw bottom-1.5 left-1.5" /><i className="screw bottom-1.5 right-1.5" />
          <p className="text-lg font-medium uppercase leading-tight tracking-[.12em] sm:text-xl">Time for photo</p>
          <p className="text-xs tracking-[.08em] text-black/70">poto-poto · photos made here</p>
        </div>

        {/* Chrome dispenser window */}
        <div className="chrome-frame p-3 sm:p-4">
          <div className="chrome-recess relative h-[min(70vh,620px)] w-[min(22vh,190px)] overflow-hidden">
            {ready && output ? (
              <div className="absolute inset-x-0 top-[3%] flex h-[94%] justify-center">
                <img
                  src={output.url}
                  alt="Your printed four-photo strip"
                  className="print-strip strip-out h-full w-auto shadow-[0_6px_14px_rgba(0,0,0,.55)]"
                />
              </div>
            ) : (
              <p role="status" className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[10px] font-bold uppercase tracking-[.22em] text-white/70">Developing…</p>
            )}
            {/* Slot lip at the top and the grab bar across the window */}
            <div className="absolute inset-x-0 top-0 h-[3%] bg-gradient-to-b from-black/80 to-transparent" />
            <div className="chrome-bar absolute inset-x-0 top-[28%] h-2.5" />
          </div>
        </div>
      </div>

      <div className={`flex flex-wrap justify-center gap-3 print:hidden ${ready ? "fade-up" : "invisible"}`}>
        <button type="button" disabled={!ready} onClick={() => output && void downloadStrip(output.url, state.capturedAt)} className="pill-button">Print</button>
        <button type="button" onClick={() => { retake(); router.replace("/booth"); }} className="pill-button">Retake</button>
      </div>
    </main>
  );
}
