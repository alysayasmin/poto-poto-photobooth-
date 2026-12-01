import { FRAME_LAYOUT } from "@/lib/frame-layout";
import { PHOTO_FILTERS, type PhotoFilter } from "@/lib/photo-filters";

export type PhotoSlot = { x: number; y: number; width: number; height: number };

const { width: STRIP_W, height: STRIP_H, padding, photoWidth, photoHeight, gap } = FRAME_LAYOUT;
const BRANDING_SPACE = 120;

export const DEFAULT_SLOTS: PhotoSlot[] = [0, 1, 2, 3].map((index) => ({
  x: padding,
  y: padding + index * (photoHeight + gap),
  width: photoWidth,
  height: photoHeight,
}));

/**
 * Finds the four transparent photo windows of an alpha-channel frame
 * (sampled down the centre column). Returns null if the frame doesn't have
 * exactly four clear windows, so callers fall back to DEFAULT_SLOTS.
 */
export function findPhotoSlots(alpha: (x: number, y: number) => number, width = STRIP_W, height = STRIP_H): PhotoSlot[] | null {
  const clear = (x: number, y: number) => alpha(x, y) < 24;
  const cx = Math.floor(width / 2);
  const rows: [number, number][] = [];
  let start = -1;
  for (let y = 0; y <= height; y++) {
    const isClear = y < height && clear(cx, y);
    if (isClear && start < 0) start = y;
    if (!isClear && start >= 0) { if (y - start >= 80) rows.push([start, y]); start = -1; }
  }
  if (rows.length !== 4) return null;
  return rows.map(([top, bottom]) => {
    const midY = Math.floor((top + bottom) / 2);
    let left = cx, right = cx;
    while (left > 0 && clear(left - 1, midY)) left--;
    while (right < width - 1 && clear(right + 1, midY)) right++;
    return { x: left, y: top, width: right - left + 1, height: bottom - top };
  });
}

export function detectFrameSlots(overlay: CanvasImageSource): PhotoSlot[] | null {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = STRIP_W; canvas.height = STRIP_H;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(overlay, 0, 0, STRIP_W, STRIP_H);
    const { data } = ctx.getImageData(0, 0, STRIP_W, STRIP_H);
    return findPhotoSlots((x, y) => data[(y * STRIP_W + x) * 4 + 3]);
  } catch {
    return null;
  }
}

/** Draws `image` into `slot`, cropping like CSS object-fit: cover. */
function drawCover(ctx: CanvasRenderingContext2D, image: CanvasImageSource, slot: PhotoSlot) {
  const source = image as { naturalWidth?: number; naturalHeight?: number; width?: number; height?: number };
  const sw = source.naturalWidth || (typeof source.width === "number" ? source.width : 0);
  const sh = source.naturalHeight || (typeof source.height === "number" ? source.height : 0);
  if (!sw || !sh) { ctx.drawImage(image, slot.x, slot.y, slot.width, slot.height); return; }
  const scale = Math.max(slot.width / sw, slot.height / sh);
  const cw = slot.width / scale, ch = slot.height / scale;
  ctx.drawImage(image, (sw - cw) / 2, (sh - ch) / 2, cw, ch, slot.x, slot.y, slot.width, slot.height);
}

export function composeStrip(ctx: CanvasRenderingContext2D, images: CanvasImageSource[], overlay: CanvasImageSource | null, filter: PhotoFilter, date: Date, slots: PhotoSlot[] = DEFAULT_SLOTS) {
  if (images.length !== 4) throw new Error("Exactly four photos are required.");
  if (!("filter" in ctx) && filter !== "original") throw new Error("This browser cannot export filters. Please use Original or a browser with canvas filter support.");
  ctx.canvas.width = STRIP_W; ctx.canvas.height = STRIP_H;
  ctx.filter = "none"; ctx.fillStyle = "#f4f2ec"; ctx.fillRect(0, 0, STRIP_W, STRIP_H);
  images.forEach((image, index) => {
    ctx.filter = PHOTO_FILTERS[filter].css;
    drawCover(ctx, image, slots[index]);
    ctx.filter = "none";
  });
  if (overlay) ctx.drawImage(overlay, 0, 0, STRIP_W, STRIP_H);
  // Only brand the strip when the frame leaves room below the last photo.
  const last = slots[3];
  if (STRIP_H - (last.y + last.height) >= BRANDING_SPACE) {
    ctx.fillStyle = "#111111"; ctx.textAlign = "center"; ctx.font = "700 32px Arial, sans-serif";
    ctx.fillText("poto-poto", STRIP_W / 2, STRIP_H - 76);
    ctx.font = "16px Arial, sans-serif";
    ctx.fillText(new Intl.DateTimeFormat("en-GB").format(date), STRIP_W / 2, STRIP_H - 39);
  }
}
