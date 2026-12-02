type MachineScreenProps = {
  title: string;
  children: React.ReactNode;
};

/** Wood background (BG1.webp) with a heading and a white screen panel. */
export function MachineScreen({ title, children }: MachineScreenProps) {
  return (
    <main className="machine-wood flex min-h-screen flex-col px-4 py-6 sm:px-[6vw] lg:px-[10vw]">
      <h1 className="my-3 text-center text-[clamp(2rem,6vw,5.5rem)] font-bold uppercase leading-none tracking-tight text-[#f4f2ec] [text-shadow:0_3px_8px_rgba(0,0,0,.55)] sm:my-5">
        {title}
      </h1>
      <section className="machine-screen flex flex-1 flex-col p-4 text-[#111] sm:p-6 lg:p-8">
        {children}
      </section>
    </main>
  );
}
