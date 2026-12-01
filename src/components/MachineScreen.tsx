import Link from "next/link";

type MachineScreenProps = {
  title: string;
  step: string;
  children: React.ReactNode;
};

/**
 * Brushed-metal booth body with a white screen, matching booth-screen.webp.
 * Built in CSS (not as an overlay on the 16:9 image) so the screen stays
 * aligned and fully visible at every viewport size.
 */
export function MachineScreen({ title, step, children }: MachineScreenProps) {
  return (
    <main className="machine-metal flex min-h-screen flex-col px-4 pb-6 pt-4 sm:px-[6vw] lg:px-[10vw]">
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[.22em] text-black/55">
        <Link href="/" className="hover:text-black">poto-poto</Link>
        <span>{step}</span>
      </div>
      <h1 className="my-3 text-center text-[clamp(2rem,6vw,5.5rem)] font-bold uppercase leading-none tracking-tight text-black sm:my-5">
        {title}
      </h1>
      <section className="machine-screen flex flex-1 flex-col p-4 text-[#111] sm:p-6 lg:p-8">
        {children}
      </section>
    </main>
  );
}
