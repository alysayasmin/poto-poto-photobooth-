// Strip of four 4x6 (2:3 portrait) photos with a branding footer.
// Windows: x=48, y=48 / 1008 / 1968 / 2928, each 624 × 936; footer 184 px.
export const FRAME_LAYOUT = { width: 720, height: 4048, padding: 48, photoWidth: 624, photoHeight: 936, gap: 24 } as const;
export const MAX_FRAME_BYTES = 4 * 1024 * 1024;
export type FrameItem = { _id: string; name: string; slug: string; imageUrl: string; isPublished: boolean; createdAt: string };
