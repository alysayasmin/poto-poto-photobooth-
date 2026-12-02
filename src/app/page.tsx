import Image from "next/image";
import Link from "next/link";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";

// Structured data so search engines connect "poto poto" / "poto-poto" to this site.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: SITE_NAME,
      alternateName: ["poto poto", "poto-poto", SITE_TITLE],
      url: SITE_URL.origin,
    },
    {
      "@type": "WebApplication",
      name: SITE_TITLE,
      url: SITE_URL.origin,
      description: SITE_DESCRIPTION,
      applicationCategory: "PhotographyApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires a camera and a modern browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ],
};

export default function Home() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <h1 className="sr-only">{SITE_TITLE}</h1>
      <Image
        src="/LP.webp"
        alt="potopoto online vintage photobooth: a red booth with a white curtain, photo strips on a cork board and a print slot"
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
