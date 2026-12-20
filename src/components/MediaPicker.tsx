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
    <div className="space-y-3 rounded border border-[var(--border-hairline)] bg-[var(--paper)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-[var(--ink)]">{label}</p>
          {helperText && (
            <p className="text-xs text-[var(--ink-muted)]">{helperText}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setLibraryOpen((prev) => !prev);
              setUploadOpen(false);
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[var(--border-strong)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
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
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[var(--sme-blue)] bg-[var(--sme-blue-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--sme-blue-dark)] hover:bg-[var(--sme-blue-soft)]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{uploadOpen ? "Tutup unggah" : "Unggah baru"}</span>
          </button>
          {selectedMediaId && (
            <button
              type="button"
              onClick={() => onSelect(null)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[var(--danger-border)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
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
          className="rounded border border-[var(--sme-green-border)] bg-[var(--sme-green-soft)] px-3 py-2 text-xs font-medium text-[var(--sme-green-text)]"
        >
          {uploadSuccess}
        </p>
      )}

      {/* Selected media preview */}
      {selectedAsset ? (
        <div className="flex flex-col gap-3 rounded border border-[var(--border-hairline)] bg-white p-3 sm:flex-row sm:items-center">
          <div className="w-full sm:w-40 shrink-0">
            <EditorialMedia
              asset={selectedAsset}
              aspectClass="aspect-[16/10]"
              showCaption={false}
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="truncate text-sm font-semibold text-[var(--ink)]">
              {selectedAsset.name}
            </p>
            <p className="text-xs text-[var(--ink-secondary)]">
              Teks alternatif: {selectedAsset.alt}
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              {formatFileSize(selectedAsset.sizeBytes)} Â·{" "}
              {selectedAsset.isIllustration ? "Foto ilustrasi demo" : "Unggahan lokal"}
            </p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-[var(--ink-muted)]">
          Belum ada gambar dipilih. Konten tetap dapat disimpan dan tampil rapi
          dengan tata letak tipografi.
        </p>
      )}

      {/* Inline Upload Panel */}
      {uploadOpen && (
        <div className="space-y-3 rounded border border-[var(--sme-blue-border)] bg-white p-4">
          <p className="font-heading text-sm font-bold text-[var(--ink)]">
            Unggah Gambar ke Pustaka Lokal
          </p>
          <p className="text-xs text-[var(--ink-muted)]">
            Format yang diterima: JPEG, PNG, atau WebP dengan ukuran maksimal 2 MB.
          </p>

          <div className="space-y-1">
            <label
              htmlFor="picker-upload-file"
              className="block text-xs font-semibold text-[var(--ink)]"
            >
              Berkas gambar
            </label>
            <input
              ref={fileInputRef}
              id="picker-upload-file"
              type="file"
              onChange={handleFileChange}
              className="block w-full rounded border border-[var(--border-strong)] bg-[var(--paper)] px-3 py-2 text-xs text-[var(--ink)] file:mr-3 file:rounded file:border-0 file:bg-[var(--sme-blue)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="picker-upload-alt"
                className="block text-xs font-semibold text-[var(--ink)]"
              >
                Teks alternatif (wajib)
              </label>
              <input
                id="picker-upload-alt"
                type="text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Contoh: Poster kuliah tamu metalurgi ekstraktif"
                className="w-full rounded border border-[var(--border-strong)] bg-white px-3 py-2 text-sm text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="picker-upload-caption"
                className="block text-xs font-semibold text-[var(--ink)]"
              >
                Keterangan gambar (opsional)
              </label>
              <input
                id="picker-upload-caption"
                type="text"
                value={captionText}
                onChange={(e) => setCaptionText(e.target.value)}
                placeholder="Contoh: Dokumentasi panitia kegiatan"
                className="w-full rounded border border-[var(--border-strong)] bg-white px-3 py-2 text-sm text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)]"
              />
            </div>
          </div>

          {uploadError && (
            <p
              role="alert"
              className="rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-2 text-xs font-medium text-[var(--danger-text)]"
            >
              {uploadError}
            </p>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={handleUpload}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded bg-[var(--sme-blue)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--sme-blue-dark)] disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{uploading ? "Menyimpan..." : "Simpan & pilih gambar"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Existing Media Selector */}
      {libraryOpen && (
        <div className="space-y-2 rounded border border-[var(--border-hairline)] bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
            Pilih dari pustaka tersimpan ({assets?.length ?? 0} gambar)
          </p>
          {loading ? (
            <p className="text-xs text-[var(--ink-muted)]">Memuat daftar media...</p>
          ) : !assets || assets.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)]">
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
                        ? "border-[var(--sme-blue)] ring-2 ring-[var(--sme-blue)]/30 bg-[var(--sme-blue-soft)]"
                        : "border-[var(--border-hairline)] bg-white hover:border-[var(--sme-blue)]"
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--paper-muted)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.src}
                        alt={asset.alt}
                        className="h-full w-full object-cover"
                      />
                      {isSelected && (
                        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-[var(--sme-blue)] px-2 py-0.5 text-[11px] font-semibold text-white">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Dipilih
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 space-y-0.5">
                      <p className="truncate text-xs font-semibold text-[var(--ink)]">
                        {asset.name}
                      </p>
                      <p className="line-clamp-2 text-[11px] text-[var(--ink-muted)]">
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
