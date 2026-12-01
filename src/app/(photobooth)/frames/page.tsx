"use client";

import { useRouter } from "next/navigation";
import { FramePicker } from "@/components/FramePicker";
import { MachineScreen } from "@/components/MachineScreen";
import { useBooth } from "@/components/BoothProvider";
import type { FrameItem } from "@/lib/frame-layout";

export default function FramesPage() {
  const { state, chooseFrame } = useBooth();
  const router = useRouter();

  const handleSelectFrame = (frame: FrameItem) => {
    chooseFrame(frame);
    router.push("/booth");
  };

  return (
    <MachineScreen title="Pick a frame" step="01 / 04 · Frame">
      <p className="mb-5 text-xs font-bold uppercase tracking-[.2em] text-black/55">Tap a frame to step inside the booth</p>
      <FramePicker selected={state.selectedFrame} onSelect={handleSelectFrame} />
    </MachineScreen>
  );
}
