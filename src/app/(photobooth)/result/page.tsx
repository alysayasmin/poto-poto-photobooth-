"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useBooth } from "@/components/BoothProvider";
import { PhotoStrip, type StripOutput } from "@/components/PhotoStrip";

export default function ResultPage() {
  const { state, retake } = useBooth();
  const router = useRouter();
  const [output, setOutput] = useState<StripOutput | null>(null);
  const ready = output?.photos === state.capturedPhotos && output?.filter === state.selectedFilter && output?.frameUrl === state.selectedFrame?.imageUrl;

  return (
    <main className="result-page booth-wall flex min-h-screen flex-col items-center px-4 py-6 text-white">
      <header className="flex w-full max-w-5xl items-center justify-between text-[10px] font-bold uppercase tracking-[.22em] text-white/70 print:hidden">
        <Link href="/" className="hover:text-white">poto-poto</Link>
        <span>04 / 04 · Photos ready</span>
      </header>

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
          <div className="chrome-recess relative h-[min(66vh,560px)] w-[min(32vh,240px)] overflow-hidden">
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

      <div className={`flex flex-wrap justify-center gap-3 print:hidden ${ready ? "fade-up" : ""}`}>
        {ready && output ? (
          <a href={output.url} download="poto-poto-strip.png" id="photo-download" className="screen-button !border-white !bg-white !text-[#111] hover:!bg-[#f0e6d8]">Download</a>
        ) : (
          <button type="button" disabled className="screen-button">Preparing PNG…</button>
        )}
        <button type="button" disabled={!ready} onClick={() => window.print()} className="screen-button !border-white">Print</button>
        <button type="button" onClick={() => { retake(); router.replace("/booth"); }} className="screen-button !border-white">Retake</button>
      </div>
      <div className={`mt-4 flex gap-5 text-xs text-white/75 print:hidden ${ready ? "fade-up" : ""}`}>
        <Link href="/filter" className="underline hover:text-white">Change filter</Link>
        <Link href="/frames" className="underline hover:text-white">New session</Link>
      </div>
    </main>
  );
}
