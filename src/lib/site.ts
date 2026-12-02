/** Public site details shared by metadata, robots, sitemap and structured data. */
export const SITE_NAME = "potopoto";
export const SITE_TITLE = "potopoto - online vintage photobooth";
export const SITE_DESCRIPTION =
  "potopoto (poto poto) is a free online vintage photobooth. Pick a classic B&W, warm or 80's filter, strike a pose for four automatic shots and print a retro photo strip, right in your browser.";

/**
 * Canonical origin. Set NEXT_PUBLIC_SITE_URL to the production domain;
 * on Vercel the production URL is used automatically as a fallback.
 */
export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
);
