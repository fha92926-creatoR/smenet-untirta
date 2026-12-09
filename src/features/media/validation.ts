import {
  ALLOWED_MEDIA_MIMES,
  MAX_MEDIA_SIZE_BYTES,
  type AllowedMediaMime,
} from "./types";

export interface MediaValidationResult {
  valid: boolean;
  error?: string;
  mimeType?: AllowedMediaMime;
}

export function validateMediaFile(file: File | null | undefined): MediaValidationResult {
  if (!file) {
    return {
      valid: false,
      error: "Pilih berkas gambar terlebih dahulu sebelum mengunggah.",
    };
  }

  const mime = file.type.toLowerCase();
  if (!ALLOWED_MEDIA_MIMES.includes(mime as AllowedMediaMime)) {
    return {
      valid: false,
      error:
        "Format berkas tidak didukung. Unggah gambar berformat JPEG, PNG, atau WebP.",
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: "Berkas gambar kosong dan tidak dapat diproses.",
    };
  }

  if (file.size > MAX_MEDIA_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      error: `Ukuran berkas (${sizeMb} MB) melebihi batas maksimal 2 MB. Kompres gambar atau pilih berkas lain.`,
    };
  }

  return {
    valid: true,
    mimeType: mime as AllowedMediaMime,
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
