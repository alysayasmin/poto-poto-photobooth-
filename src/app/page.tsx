import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden">
      <Image
        src="/LP.webp"
        alt="Vintage poto-poto photobooth with a central curtain"
        fill
        priority
        sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <Link href="/filter" className="pill-button pill-button--lg">
          let&apos;s take a pict!
        </Link>
      </div>
    </main>
  );
}
