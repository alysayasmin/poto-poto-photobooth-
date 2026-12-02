import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Only the landing page is indexable; booth steps need an in-progress session.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: new URL("/", SITE_URL).toString(), changeFrequency: "monthly", priority: 1 }];
}
