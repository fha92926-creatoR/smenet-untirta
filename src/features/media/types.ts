export type AllowedMediaMime = "image/jpeg" | "image/png" | "image/webp";

export const ALLOWED_MEDIA_MIMES: AllowedMediaMime[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const MAX_MEDIA_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export interface MediaAsset {
  id: string;
  name: string;
  src: string;
  alt: string;
  caption: string;
  mimeType: AllowedMediaMime;
  sizeBytes: number;
  width?: number;
  height?: number;
  isIllustration: boolean;
  isDemoFixture: boolean;
  createdAt: string;
}
