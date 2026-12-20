"use client";

import { Check, Pencil, Trash2, Upload, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { EditorialMedia } from "@/components/EditorialMedia";
import { StatusBadge } from "@/components/StatusBadge";
import { canPublishOrDelete, type AuthSession } from "@/features/auth/types";
import {
  deleteMediaAsset,
  getMediaUsageCounts,
  listMediaAssets,
  updateMediaAssetMeta,
  uploadMediaAsset,
} from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import { formatFileSize, validateMediaFile } from "@/features/media/validation";
import { useSmenetQuery } from "@/lib/use-smenet-data";

interface MediaPagePayload {
  assets: MediaAsset[];
  usageCounts: Record<string, number>;
}

export default function AdminMediaPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [captionText, setCaptionText] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAlt, setEditAlt] = useState("");
  const [editCaption, setEditCaption] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fetcher = useCallback(async (): Promise<MediaPagePayload> => {
    const [assets, usageCounts] = await Promise.all([
      listMediaAssets(),
      getMediaUsageCounts(),
    ]);
    return { assets, usageCounts };
  }, []);

  const { data, loading, error, reload } = useSmenetQuery(fetcher);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    setUploadSuccess(null);
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const result = validateMediaFile(file);
    if (!result.valid) {
      setSelectedFile(null);
      setUploadError(result.error ?? "Berkas tidak memenuhi syarat.");
      return;
    }

    setSelectedFile(file);
    if (!altText.trim()) {
      const cleanName = file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[-_]+/g, " ");
      setAltText(cleanName);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    setUploadSuccess(null);

    const check = validateMediaFile(selectedFile);
    if (!check.valid || !selectedFile) {
      setUploadError(
        check.error ?? "Pilih berkas gambar JPEG, PNG, atau WebP hingga 2 MB.",
      );
      return;
    }

    if (altText.trim().length < 3) {
      setUploadError(
        "Teks alternatif wajib diisi minimal 3 karakter sebelum mengunggah.",
      );
      return;
    }

    setUploading(true);
    try {
      const saved = await uploadMediaAsset({
        file: selectedFile,
        alt: altText.trim(),
        caption: captionText.trim(),
      });
      await reload();
      setSelectedFile(null);
      setAltText("");
      setCaptionText("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setUploadSuccess(
        `Media "${saved.name}" tersimpan di IndexedDB dan dapat dipakai kembali pada kegiatan maupun publikasi setelah refresh.`,
      );
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Gagal menyimpan gambar.",
      );
    } finally {
      setUploading(false);
    }
  };

  const startEdit = (asset: MediaAsset) => {
    setEditingId(asset.id);
    setEditAlt(asset.alt);
    setEditCaption(asset.caption);
    setEditError(null);
  };

  const saveEdit = async (id: string) => {
    setEditError(null);
    try {
      await updateMediaAssetMeta(id, { alt: editAlt, caption: editCaption });
      setEditingId(null);
      await reload();
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Gagal memperbarui teks alternatif.",
      );
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    try {
      await deleteMediaAsset(asset.id);
      setConfirmDeleteId(null);
      setUploadSuccess(`Media "${asset.name}" telah dihapus.`);
      await reload();
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Gagal menghapus media.",
      );
    }
  };

  return (
    <AdminShell
      title="Pustaka Media"
      subtitle="Unggah poster atau foto kegiatan (JPEG, PNG, WebP hingga 2 MB), lengkapi teks alternatif, dan pakai ulang di berbagai konten."
    >
      {(session: AuthSession) => (
      <div className="space-y-8">
        {/* Upload Form */}
        <section
          aria-labelledby="judul-unggah-media"
          className="rounded border border-[var(--border-hairline)] bg-white p-5 sm:p-6 space-y-4"
        >
          <div className="space-y-1">
            <h2
              id="judul-unggah-media"
              className="font-heading text-lg font-bold text-[var(--ink)]"
            >
              Unggah Gambar Baru
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Format yang diterima: JPEG, PNG, atau WebP. Batas ukuran maksimal
              2 MB per gambar. Gambar disimpan secara lokal di IndexedDB browser.
            </p>
          </div>

          <form onSubmit={handleUploadSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="media-file-input"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                Pilih berkas gambar <span className="text-[var(--danger-text)]">*</span>
              </label>
              <input
                ref={fileInputRef}
                id="media-file-input"
                type="file"
                onChange={handleFileChange}
                className="block w-full rounded border border-[var(--border-strong)] bg-[var(--paper)] px-3 py-2 text-sm text-[var(--ink)] file:mr-4 file:rounded file:border-0 file:bg-[var(--sme-blue)] file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[var(--sme-blue-dark)]"
              />
              {selectedFile && (
                <p className="text-xs text-[var(--sme-green-text)]">
                  Berkas siap diunggah: <strong>{selectedFile.name}</strong> (
                  {formatFileSize(selectedFile.size)})
                </p>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="media-alt-input"
                  className="block text-sm font-semibold text-[var(--ink)]"
                >
                  Teks alternatif (alt text){" "}
                  <span className="text-[var(--danger-text)]">*</span>
                </label>
                <input
                  id="media-alt-input"
                  type="text"
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Jelaskan isi gambar secara singkat untuk pembaca layar"
                  className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="media-caption-input"
                  className="block text-sm font-semibold text-[var(--ink)]"
                >
                  Keterangan gambar (opsional)
                </label>
                <input
                  id="media-caption-input"
                  type="text"
                  value={captionText}
                  onChange={(e) => setCaptionText(e.target.value)}
                  placeholder="Contoh: Poster resmi Kuliah Tamu Metalurgi"
                  className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)]"
                />
              </div>
            </div>

            {uploadError && (
              <div
                role="alert"
                className="rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] px-4 py-3 text-sm font-medium text-[var(--danger-text)]"
              >
                {uploadError}
              </div>
            )}

            {uploadSuccess && (
              <div
                role="status"
                className="rounded border border-[var(--sme-green-border)] bg-[var(--sme-green-soft)] px-4 py-3 text-sm font-medium text-[var(--sme-green-text)]"
              >
                {uploadSuccess}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={uploading}
                className="inline-flex min-h-[44px] items-center gap-2 rounded bg-[var(--sme-blue)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)] disabled:opacity-60"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{uploading ? "Mengunggah..." : "Unggah ke pustaka"}</span>
              </button>
            </div>
          </form>
        </section>

        {/* Media Assets Grid */}
        <section aria-labelledby="judul-daftar-media" className="space-y-4">
          <div className="flex items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
            <h2
              id="judul-daftar-media"
              className="font-heading text-xl font-bold text-[var(--ink)]"
            >
              Media Tersimpan ({data?.assets.length ?? 0})
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">
              Semua gambar di sini dapat dipilih di editor Kegiatan dan Publikasi
            </span>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4 text-sm text-[var(--danger-text)]"
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="h-56 rounded bg-[var(--paper-muted)]" />
              <div className="h-56 rounded bg-[var(--paper-muted)]" />
              <div className="h-56 rounded bg-[var(--paper-muted)]" />
            </div>
          ) : !data?.assets.length ? (
            <p className="rounded border border-[var(--border-hairline)] bg-white p-6 text-sm text-[var(--ink-muted)]">
              Belum ada media tersimpan.
            </p>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.assets.map((asset) => {
                const usage = data.usageCounts[asset.id] ?? 0;
                const isEditing = editingId === asset.id;
                return (
                  <li
                    key={asset.id}
                    className="flex flex-col rounded border border-[var(--border-hairline)] bg-white overflow-hidden"
                  >
                    <div className="p-3 pb-0">
                      <EditorialMedia
                        asset={asset}
                        aspectClass="aspect-[16/10]"
                        showCaption={false}
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                      {isEditing ? (
                        <div className="space-y-2.5">
                          <div className="space-y-1">
                            <label
                              htmlFor={`edit-alt-${asset.id}`}
                              className="block text-xs font-semibold text-[var(--ink)]"
                            >
                              Teks alternatif
                            </label>
                            <input
                              id={`edit-alt-${asset.id}`}
                              type="text"
                              value={editAlt}
                              onChange={(e) => setEditAlt(e.target.value)}
                              className="w-full rounded border border-[var(--border-strong)] bg-white px-2.5 py-1.5 text-xs text-[var(--ink)]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label
                              htmlFor={`edit-cap-${asset.id}`}
                              className="block text-xs font-semibold text-[var(--ink)]"
                            >
                              Keterangan
                            </label>
                            <input
                              id={`edit-cap-${asset.id}`}
                              type="text"
                              value={editCaption}
                              onChange={(e) => setEditCaption(e.target.value)}
                              className="w-full rounded border border-[var(--border-strong)] bg-white px-2.5 py-1.5 text-xs text-[var(--ink)]"
                            />
                          </div>
                          {editError && (
                            <p role="alert" className="text-xs text-[var(--danger-solid)]">
                              {editError}
                            </p>
                          )}
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => void saveEdit(asset.id)}
                              className="inline-flex items-center gap-1 rounded bg-[var(--sme-blue)] px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Simpan</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)]"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Batal</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <StatusBadge
                              label={
                                asset.isIllustration
                                  ? "Foto ilustrasi"
                                  : "Unggahan lokal"
                              }
                              tone={asset.isIllustration ? "past" : "open"}
                            />
                            <span className="text-xs text-[var(--ink-muted)]">
                              {usage > 0
                                ? `Dipakai di ${usage} konten`
                                : "Belum dipakai"}
                            </span>
                          </div>
                          <p className="truncate text-sm font-semibold text-[var(--ink)]">
                            {asset.name}
                          </p>
                          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                            <strong className="text-[var(--ink)]">Alt:</strong>{" "}
                            {asset.alt}
                          </p>
                          {asset.caption && (
                            <p className="text-xs text-[var(--ink-muted)]">
                              {asset.caption}
                            </p>
                          )}
                          <p className="text-[11px] text-[var(--ink-muted)]">
                            {asset.mimeType.replace("image/", "").toUpperCase()} Â·{" "}
                            {formatFileSize(asset.sizeBytes)}
                            {asset.width && asset.height
                              ? ` Â· ${asset.width}x${asset.height} px`
                              : ""}
                          </p>
                        </div>
                      )}

                      {!isEditing && (
                        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-3">
                          <button
                            type="button"
                            onClick={() => startEdit(asset)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Ubah alt</span>
                          </button>

                          {canPublishOrDelete(session.role) &&
                            (confirmDeleteId === asset.id ? (
                              <div className="inline-flex items-center gap-1.5 rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] px-2 py-1">
                                <button
                                  type="button"
                                  onClick={() => void handleDelete(asset)}
                                  className="text-xs font-bold text-[var(--danger-text)] hover:underline px-1"
                                >
                                  Ya, hapus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-xs text-[var(--ink-secondary)] hover:underline px-1"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(asset.id)}
                                className="inline-flex min-h-[34px] items-center gap-1 rounded border border-[var(--danger-border)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
                              >
                                <Trash2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Hapus</span>
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
      )}
    </AdminShell>
  );
}
