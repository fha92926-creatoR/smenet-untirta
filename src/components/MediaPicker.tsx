"use client";

import { Check, ImagePlus, Trash2, Upload } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { EditorialMedia } from "@/components/EditorialMedia";
import {
  listMediaAssets,
  uploadMediaAsset,
} from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import { formatFileSize, validateMediaFile } from "@/features/media/validation";
import { useSmenetQuery } from "@/lib/use-smenet-data";

interface MediaPickerProps {
  label: string;
  helperText?: string;
  selectedMediaId: string | null;
  onSelect: (mediaId: string | null) => void;
}

export function MediaPicker({
  label,
  helperText,
  selectedMediaId,
  onSelect,
}: MediaPickerProps) {
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [captionText, setCaptionText] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetcher = useCallback(async () => listMediaAssets(), []);
  const { data: assets, loading, reload } = useSmenetQuery(fetcher);

  const selectedAsset: MediaAsset | null =
    assets?.find((item) => item.id === selectedMediaId) ?? null;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    setUploadSuccess(null);
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setPendingFile(null);
      return;
    }
    const check = validateMediaFile(file);
    if (!check.valid) {
      setPendingFile(null);
      setUploadError(check.error ?? "Berkas gambar tidak valid.");
      return;
    }
    setPendingFile(file);
    if (!altText.trim()) {
      const cleanName = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      setAltText(cleanName);
    }
  };

  const handleUpload = async () => {
    setUploadError(null);
    setUploadSuccess(null);

    const check = validateMediaFile(pendingFile);
    if (!check.valid || !pendingFile) {
      setUploadError(check.error ?? "Pilih berkas gambar JPEG, PNG, atau WebP.");
      return;
    }
    if (altText.trim().length < 3) {
      setUploadError("Teks alternatif wajib diisi minimal 3 karakter.");
      return;
    }

    setUploading(true);
    try {
      const created = await uploadMediaAsset({
        file: pendingFile,
        alt: altText.trim(),
        caption: captionText.trim(),
      });
      await reload();
      onSelect(created.id);
      setPendingFile(null);
      setAltText("");
      setCaptionText("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setUploadSuccess(`Gambar "${created.name}" berhasil diunggah dan dipilih.`);
      setUploadOpen(false);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Gagal mengunggah gambar.",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3 rounded border border-[#DDD9D0] bg-[#FAF9F6] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-[#1A232B]">{label}</p>
          {helperText && (
            <p className="text-xs text-[#5C6975]">{helperText}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setLibraryOpen((prev) => !prev);
              setUploadOpen(false);
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[#C8C3B8] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
          >
            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{libraryOpen ? "Tutup pustaka" : "Pilih dari media"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setUploadOpen((prev) => !prev);
              setLibraryOpen(false);
              setUploadError(null);
              setUploadSuccess(null);
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[#006AA6] bg-[#EAF4FA] px-3 py-1.5 text-xs font-semibold text-[#005282] hover:bg-[#dceef8]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{uploadOpen ? "Tutup unggah" : "Unggah baru"}</span>
          </button>
          {selectedMediaId && (
            <button
              type="button"
              onClick={() => onSelect(null)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#E0B4B4] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#7A2020] hover:bg-[#FDF2F2]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lepas</span>
            </button>
          )}
        </div>
      </div>

      {uploadSuccess && (
        <p
          role="status"
          className="rounded border border-[#C6DDA7] bg-[#EEF6E4] px-3 py-2 text-xs font-medium text-[#2F5B12]"
        >
          {uploadSuccess}
        </p>
      )}

      {/* Selected media preview */}
      {selectedAsset ? (
        <div className="flex flex-col gap-3 rounded border border-[#DDD9D0] bg-white p-3 sm:flex-row sm:items-center">
          <div className="w-full sm:w-40 shrink-0">
            <EditorialMedia
              asset={selectedAsset}
              aspectClass="aspect-[16/10]"
              showCaption={false}
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="truncate text-sm font-semibold text-[#1A232B]">
              {selectedAsset.name}
            </p>
            <p className="text-xs text-[#42505C]">
              Teks alternatif: {selectedAsset.alt}
            </p>
            <p className="text-xs text-[#5C6975]">
              {formatFileSize(selectedAsset.sizeBytes)} ·{" "}
              {selectedAsset.isIllustration ? "Foto ilustrasi demo" : "Unggahan lokal"}
            </p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-[#5C6975]">
          Belum ada gambar dipilih. Konten tetap dapat disimpan dan tampil rapi
          dengan tata letak tipografi.
        </p>
      )}

      {/* Inline Upload Panel */}
      {uploadOpen && (
        <div className="space-y-3 rounded border border-[#BCDCEE] bg-white p-4">
          <p className="font-heading text-sm font-bold text-[#1A232B]">
            Unggah Gambar ke Pustaka Lokal
          </p>
          <p className="text-xs text-[#5C6975]">
            Format yang diterima: JPEG, PNG, atau WebP dengan ukuran maksimal 2 MB.
          </p>

          <div className="space-y-1">
            <label
              htmlFor="picker-upload-file"
              className="block text-xs font-semibold text-[#1A232B]"
            >
              Berkas gambar
            </label>
            <input
              ref={fileInputRef}
              id="picker-upload-file"
              type="file"
              onChange={handleFileChange}
              className="block w-full rounded border border-[#C8C3B8] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1A232B] file:mr-3 file:rounded file:border-0 file:bg-[#006AA6] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="picker-upload-alt"
                className="block text-xs font-semibold text-[#1A232B]"
              >
                Teks alternatif (wajib)
              </label>
              <input
                id="picker-upload-alt"
                type="text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Contoh: Poster kuliah tamu metalurgi ekstraktif"
                className="w-full rounded border border-[#C8C3B8] bg-white px-3 py-2 text-sm text-[#1A232B]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="picker-upload-caption"
                className="block text-xs font-semibold text-[#1A232B]"
              >
                Keterangan gambar (opsional)
              </label>
              <input
                id="picker-upload-caption"
                type="text"
                value={captionText}
                onChange={(e) => setCaptionText(e.target.value)}
                placeholder="Contoh: Dokumentasi panitia kegiatan"
                className="w-full rounded border border-[#C8C3B8] bg-white px-3 py-2 text-sm text-[#1A232B]"
              />
            </div>
          </div>

          {uploadError && (
            <p
              role="alert"
              className="rounded border border-[#E0B4B4] bg-[#FDF2F2] px-3 py-2 text-xs font-medium text-[#7A2020]"
            >
              {uploadError}
            </p>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={handleUpload}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded bg-[#006AA6] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#005282] disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{uploading ? "Menyimpan..." : "Simpan & pilih gambar"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Existing Media Selector */}
      {libraryOpen && (
        <div className="space-y-2 rounded border border-[#DDD9D0] bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#5C6975]">
            Pilih dari pustaka tersimpan ({assets?.length ?? 0} gambar)
          </p>
          {loading ? (
            <p className="text-xs text-[#5C6975]">Memuat daftar media...</p>
          ) : !assets || assets.length === 0 ? (
            <p className="text-xs text-[#5C6975]">
              Belum ada media tersimpan. Gunakan tombol Unggah baru.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {assets.map((asset) => {
                const isSelected = asset.id === selectedMediaId;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      onSelect(asset.id);
                      setLibraryOpen(false);
                    }}
                    className={`group flex flex-col overflow-hidden rounded border text-left transition-colors ${
                      isSelected
                        ? "border-[#006AA6] ring-2 ring-[#006AA6]/30 bg-[#EAF4FA]"
                        : "border-[#DDD9D0] bg-white hover:border-[#006AA6]"
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3F1EB]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.src}
                        alt={asset.alt}
                        className="h-full w-full object-cover"
                      />
                      {isSelected && (
                        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-[#006AA6] px-2 py-0.5 text-[11px] font-semibold text-white">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Dipilih
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 space-y-0.5">
                      <p className="truncate text-xs font-semibold text-[#1A232B]">
                        {asset.name}
                      </p>
                      <p className="line-clamp-2 text-[11px] text-[#5C6975]">
                        {asset.alt}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
