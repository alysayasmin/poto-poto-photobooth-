"use client";

import { Satisfy } from "next/font/google";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { useBooth } from "@/components/BoothProvider";
import { Camera } from "@/components/Camera";
import { PHOTO_FILTERS, type PhotoFilter } from "@/lib/photo-filters";

const script = Satisfy({ weight: "400", subsets: ["latin"], display: "swap" });

export default function FilterPage() {
  const { state, chooseFilter, startSession } = useBooth();
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);

  function start() {
    startSession();
    router.push("/booth");
  }

  return (
    <main className="machine-wood flex min-h-screen items-center justify-center p-4 sm:p-8 lg:p-[5.5vw]">
      <section className="grid w-full max-w-[1700px] items-center gap-8 rounded-[32px] bg-[#dedede] p-5 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-[4vw] md:rounded-[48px] md:px-[6vw] md:py-10">
        {/* Camera: 2:3 portrait, the same shape as each 4x6 photo */}
        <div className="mx-auto aspect-[2/3] w-full max-w-[360px] rounded-[32px] md:h-[min(72vh,780px)] md:w-auto md:max-w-none md:rounded-[40px]">
          <Camera videoRef={videoRef} filter={PHOTO_FILTERS[state.selectedFilter].css} />
        </div>

        <div>
          <h1 className={`${script.className} mb-8 text-[clamp(2.5rem,5vw,5.25rem)] leading-[1.15] text-[#d10a0a]`}>
            Choose your fav filter first
          </h1>
          <div className="max-w-[550px] bg-[#f4f4f4] p-6 sm:p-8">
            <div className="flex flex-wrap gap-4" role="group" aria-label="Photo filter">
              {(Object.keys(PHOTO_FILTERS) as PhotoFilter[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => chooseFilter(key)}
                  aria-pressed={state.selectedFilter === key}
                  className="pill-button"
                >
                  {PHOTO_FILTERS[key].label}
                </button>
              ))}
            </div>
            <p className="my-8 text-base leading-relaxed text-black/60">
              See how it looks live. The filter is applied to all four photos; your frame keeps its original colors.
            </p>
            <button type="button" onClick={start} className="pill-button pill-button--lg">Start shooting</button>
          </div>
        </div>
      </section>
    </main>
  );
}
