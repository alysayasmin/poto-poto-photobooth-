export const PHOTO_FILTERS = {
  // Classic Booth B&W
  bw: { label: "B&W", css: "grayscale(1) contrast(2) brightness(1.1)" },
  // Silver Gelatin (warm B&W)
  warm: { label: "Warm", css: "grayscale(1) sepia(0.25) contrast(1.8) brightness(1.05)" },
  // Faded Film Color
  eighties: { label: "80's", css: "contrast(1.6) saturate(0.7) sepia(0.2) brightness(1.05)" },
} as const;
export type PhotoFilter = keyof typeof PHOTO_FILTERS;
export const DEFAULT_FILTER: PhotoFilter = "bw";
export function isPhotoFilter(value: unknown): value is PhotoFilter {
  return typeof value === "string" && Object.hasOwn(PHOTO_FILTERS, value);
}
