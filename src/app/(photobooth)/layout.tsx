import type { Metadata } from "next";
import { BoothGuard } from "@/components/BoothGuard";
import { BoothProvider } from "@/components/BoothProvider";

// Booth steps depend on an in-progress session, so keep them out of search results.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function PhotoboothLayout({ children }: { children: React.ReactNode }) {
  return (
    <BoothProvider>
      <BoothGuard>{children}</BoothGuard>
    </BoothProvider>
  );
}
