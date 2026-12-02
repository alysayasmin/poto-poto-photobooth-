import type { FrameItem } from "@/lib/frame-layout";
import { DEFAULT_FILTER, isPhotoFilter, type PhotoFilter } from "@/lib/photo-filters";

/** Photos per strip. */
export const PHOTO_COUNT = 4;

export type BoothState = {
  selectedFrame: FrameItem | null;
  capturedPhotos: string[];
  selectedFilter: PhotoFilter;
  capturedAt: string | null;
};

export const BOOTH_STORAGE_KEY = "poto-poto:booth:v1";

export const initialBoothState: BoothState = {
  selectedFrame: null,
  capturedPhotos: [],
  selectedFilter: DEFAULT_FILTER,
  capturedAt: null,
};

function isValidFrame(frame: unknown): frame is FrameItem {
  if (!frame || typeof frame !== "object") return false;
  const { _id, name, imageUrl, isPublished } = frame as Partial<FrameItem>;
  return (
    typeof _id === "string" &&
    typeof name === "string" &&
    typeof imageUrl === "string" &&
    isPublished === true &&
    (imageUrl.startsWith("https://") || imageUrl.startsWith("/uploads/frames/"))
  );
}

function isValidPhotoList(photos: unknown): photos is string[] {
  return (
    Array.isArray(photos) &&
    photos.length <= PHOTO_COUNT &&
    photos.every((photo) => typeof photo === "string" && /^data:image\/(jpeg|png);base64,/.test(photo))
  );
}

/** Restores a saved session; anything malformed starts a fresh one. */
export function restoreBoothState(raw: string | null): BoothState {
  if (!raw) return initialBoothState;
  try {
    const data = JSON.parse(raw);
    // The frame is picked last, so it may legitimately be missing.
    const frame = data.selectedFrame ?? null;
    if (frame !== null && !isValidFrame(frame)) return initialBoothState;
    if (!isValidPhotoList(data.capturedPhotos)) return initialBoothState;
    return {
      selectedFrame: frame,
      capturedPhotos: data.capturedPhotos,
      selectedFilter: isPhotoFilter(data.selectedFilter) ? data.selectedFilter : DEFAULT_FILTER,
      capturedAt: typeof data.capturedAt === "string" && !Number.isNaN(Date.parse(data.capturedAt)) ? data.capturedAt : null,
    };
  } catch {
    return initialBoothState;
  }
}

/** Starting a new strip from the filter step: keep the filter, drop photos and frame. */
export function startSessionState(state: BoothState): BoothState {
  return { ...initialBoothState, selectedFilter: state.selectedFilter };
}

/** Retake keeps the chosen filter and frame. */
export function retakeState(state: BoothState): BoothState {
  return { ...state, capturedPhotos: [], capturedAt: null };
}

/** Route guard. Flow: /filter → /booth (4 photos) → /frames → /result. */
export function flowRedirect(path: string, state: BoothState): string | null {
  const done = state.capturedPhotos.length === PHOTO_COUNT;
  switch (path) {
    case "/booth":
      return done ? "/frames" : null;
    case "/frames":
      return done ? null : "/booth";
    case "/result":
      if (!done) return "/booth";
      if (!state.selectedFrame) return "/frames";
      if (!isPhotoFilter(state.selectedFilter)) return "/filter";
      return null;
    default:
      return null;
  }
}
