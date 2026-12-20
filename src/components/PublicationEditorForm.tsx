"use client";

import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FileEdit,
  Lock,
  Save,
  Send,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { MediaPicker } from "@/components/MediaPicker";
import { PublicationDetailView } from "@/components/PublicationDetailView";
import { StatusBadge } from "@/components/StatusBadge";
import { getMediaAssetById } from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import {
  publicationDraftSchema,
  publicationPublishSchema,
  type PublicationFormValues,
} from "@/features/publications/schema";
import {
  publishPublication,
  savePublicationDraft,
} from "@/features/publications/service";
import {
  PUBLICATION_CATEGORIES,
  type Publication,
} from "@/features/publications/types";
import { formatDateWib, slugify } from "@/lib/demo-clock";

interface PublicationEditorFormProps {
  initialPublication?: Publication | null;
  canPublish?: boolean;
}

function toDefaultValues(pub?: Publication | null): PublicationFormValues {
  if (!pub) {
    return {
      title: "",
      category: "Catatan Teknis",
      author: "",
      excerpt: "",
      content: "",
      coverMediaId: null,
      referencesText: "",
    };
  }
  return {
    title: pub.title,
    category: pub.category,
    author: pub.author,
    excerpt: pub.excerpt,
    content: pub.content,
    coverMediaId: pub.coverMediaId,
    referencesText: pub.references.join("\n"),
  };
}

export function PublicationEditorForm({
  initialPublication = null,
  canPublish = true,
}: PublicationEditorFormProps) {
  const [currentPub, setCurrentPub] = useState<Publication | null>(
    initialPublication,
  );
  const [showPreview, setShowPreview] = useState(false);
  const [previewCover, setPreviewCover] = useState<MediaAsset | null>(null);
  const [submittingAction, setSubmittingAction] = useState<
    "draft" | "publish" | null
  >(null);
  const [feedback, setFeedback] = useState<{
    kind: "draft" | "published" | "error";
    message: string;
  } | null>(null);

  const {
    register,
    control,
    getValues,
    setError,
    clearErrors,
    setFocus,
    formState: { errors },
  } = useForm<PublicationFormValues>({
    defaultValues: toDefaultValues(initialPublication),
  });

  const watched = useWatch({ control });
  const coverMediaId = watched.coverMediaId ?? null;

  useEffect(() => {
    let active = true;
    if (!coverMediaId) return;
    void getMediaAssetById(coverMediaId).then((asset) => {
      if (active) setPreviewCover(asset);
    });
    return () => {
      active = false;
    };
  }, [coverMediaId]);

  const resolvedPreviewCover =
    coverMediaId && previewCover?.id === coverMediaId ? previewCover : null;

  const previewSlug = useMemo(() => {
    if (currentPub) return currentPub.slug;
    return slugify(watched.title || "publikasi-baru");
  }, [currentPub, watched.title]);

  const previewPubObject: Publication = useMemo(
    () => ({
      id: currentPub?.id ?? "pub-preview",
      slug: previewSlug,
      title: watched.title ?? "",
      category: watched.category ?? "Catatan Teknis",
      author: watched.author ?? "",
      excerpt: watched.excerpt ?? "",
      content: watched.content ?? "",
      coverMediaId: watched.coverMediaId ?? null,
      references: (watched.referencesText ?? "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
      status: currentPub?.status ?? "draft",
      isDemoFixture: currentPub?.isDemoFixture ?? false,
      publishedAt: currentPub?.publishedAt ?? null,
      createdAt: currentPub?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
    [currentPub, previewSlug, watched],
  );

  const runAction = async (target: "draft" | "publish") => {
    clearErrors();
    setFeedback(null);

    if (target === "publish" && !canPublish) {
      setFeedback({
        kind: "error",
        message:
          "Akun berstatus Staff hanya dapat menyimpan draf. Minta Admin atau Superadmin untuk menerbitkan publikasi.",
      });
      return;
    }

    const values = getValues();
    const schema =
      target === "publish" ? publicationPublishSchema : publicationDraftSchema;
    const parsed = schema.safeParse(values);

    if (!parsed.success) {
      let firstField: keyof PublicationFormValues | null = null;
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof PublicationFormValues | undefined;
        if (field) {
          if (!firstField) firstField = field;
          setError(field, { type: "manual", message: issue.message });
        }
      }
      if (firstField) setFocus(firstField);
      setFeedback({
        kind: "error",
        message:
          target === "publish"
            ? "Artikel belum dapat diterbitkan. Perbaiki kolom yang ditandai di bawah; isian lainnya tetap dipertahankan."
            : "Periksa kolom judul sebelum menyimpan draf.",
      });
      return;
    }

    setSubmittingAction(target);
    try {
      const saved =
        target === "publish"
          ? await publishPublication({
              id: currentPub?.id,
              values: parsed.data,
            })
          : await savePublicationDraft({
              id: currentPub?.id,
              values: parsed.data,
            });

      const wasNew = !currentPub;
      setCurrentPub(saved);

      if (wasNew && typeof window !== "undefined") {
        window.history.replaceState(null, "", `/admin/publications/${saved.id}`);
      }

      if (target === "draft") {
        setFeedback({
          kind: "draft",
          message:
            "Draf publikasi berhasil disimpan di perangkat ini. Artikel belum tampil di daftar bacaan publik sebelum diterbitkan.",
        });
      } else {
        setFeedback({
          kind: "published",
          message: `Artikel berhasil diterbitkan dengan tanggal ${formatDateWib(saved.publishedAt)} dan sudah tampil di beranda serta daftar publikasi.`,
        });
      }
    } catch (err) {
      setFeedback({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan publikasi ke penyimpanan lokal.",
      });
    } finally {
      setSubmittingAction(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/publications"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sme-blue)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke daftar publikasi</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {currentPub && (
            <StatusBadge
              label={currentPub.status === "published" ? "Terbit" : "Draf"}
              tone={currentPub.status === "published" ? "open" : "draft"}
            />
          )}
          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-[var(--border-strong)] bg-white dark:bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] dark:text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
          >
            {showPreview ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tutup pratinjau</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pratinjau baca</span>
              </>
            )}
          </button>

          {currentPub?.status === "published" && (
            <Link
              href={`/publications/${currentPub.slug}`}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded bg-[var(--sme-green)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--sme-green-dark)]"
            >
              <span>Lihat halaman publik</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Distinct Draft vs Published vs Error Feedback */}
      {feedback && (
        <div
          role={feedback.kind === "error" ? "alert" : "status"}
          className={`rounded border p-4 text-sm ${
            feedback.kind === "published"
              ? "border-[var(--sme-green-border)] bg-[var(--sme-green-soft)] text-[var(--sme-green-text)]"
              : feedback.kind === "draft"
                ? "border-[var(--border-hairline)] bg-[var(--paper-muted)] text-[var(--ink)]"
                : "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
          }`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              {feedback.kind === "published" ? (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sme-green)]"
                  aria-hidden="true"
                />
              ) : feedback.kind === "draft" ? (
                <FileEdit
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ink-secondary)]"
                  aria-hidden="true"
                />
              ) : null}
              <div className="space-y-1">
                <p className="font-semibold">
                  {feedback.kind === "published"
                    ? "Status: Terbit di Halaman Publik"
                    : feedback.kind === "draft"
                      ? "Status: Tersimpan sebagai Draf (Privat)"
                      : "Validasi Belum Lengkap"}
                </p>
                <p className="text-xs leading-relaxed">{feedback.message}</p>
              </div>
            </div>

            {feedback.kind === "published" && currentPub && (
              <Link
                href={`/publications/${currentPub.slug}`}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded bg-[var(--sme-blue)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
              >
                <span>Lihat halaman publik</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}

            {feedback.kind === "draft" && (
              <button
                type="button"
                onClick={() => setShowPreview(true)}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded border border-[var(--border-strong)] bg-white px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pratinjau draf</span>
              </button>
            )}
          </div>
        </div>
      )}

      {showPreview && (
        <section
          aria-label="Pratinjau artikel publikasi"
          className="rounded border-2 border-[var(--sme-blue)] bg-[var(--paper)]"
        >
          <PublicationDetailView
            publication={previewPubObject}
            cover={resolvedPreviewCover}
            isPreview
          />
        </section>
      )}

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void runAction("publish");
        }}
        className="space-y-6 rounded border border-[var(--border-hairline)] bg-white dark:bg-[var(--surface)] p-5 sm:p-6"
      >
        {/* Slug Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[var(--border-hairline)] bg-[var(--paper)] dark:bg-[var(--surface)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)]">
          <div className="flex items-center gap-2 min-w-0">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
            <span className="truncate">
              Alamat artikel:{" "}
              <code className="font-mono font-semibold text-[var(--ink)]">
                /publications/{previewSlug}
              </code>
            </span>
          </div>
          <span className="text-[var(--ink-muted)]">
            {currentPub
              ? "Slug tetap dipertahankan saat judul diperbarui."
              : "Slug unik dibentuk otomatis saat pertama disimpan."}
          </span>
        </div>

        {/* Title */}
        <div className="space-y-1.5">
          <label
            htmlFor="pub-title"
            className="block text-sm font-semibold text-[var(--ink)]"
          >
            Judul publikasi <span className="text-[var(--danger-text)]">*</span>
          </label>
          <input
            id="pub-title"
            type="text"
            {...register("title")}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "pub-title-err" : undefined}
            placeholder="Contoh: Ringkasan Proses Pelindian Nikel Laterit pada Skala Laboratorium"
            className={`w-full rounded border px-3.5 py-2.5 text-sm text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)] ${
              errors.title
                ? "border-[var(--danger-solid)] bg-[var(--danger-bg)] dark:bg-[var(--danger-bg)]"
                : "border-[var(--border-strong)] bg-white dark:bg-[var(--surface)]"
            }`}
          />
          {errors.title && (
            <p
              id="pub-title-err"
              role="alert"
              className="text-xs font-medium text-[var(--danger-solid)]"
            >
              {errors.title.message}
            </p>
          )}
        </div>

        {/* Category & Author */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="pub-category"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              Kategori
            </label>
            <select
              id="pub-category"
              {...register("category")}
              className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)]"
            >
              {PUBLICATION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="pub-author"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              Penulis atau tim redaksi{" "}
              <span className="text-xs font-normal text-[var(--ink-muted)]">
                (wajib saat terbit)
              </span>
            </label>
            <input
              id="pub-author"
              type="text"
              {...register("author")}
              aria-invalid={Boolean(errors.author)}
              aria-describedby={errors.author ? "pub-author-err" : undefined}
              placeholder="Contoh: Tim Redaksi Keilmuan SMENET"
              className={`w-full rounded border px-3.5 py-2.5 text-sm text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)] ${
                errors.author
                  ? "border-[var(--danger-solid)] bg-[var(--danger-bg)] dark:bg-[var(--danger-bg)]"
                  : "border-[var(--border-strong)] bg-white dark:bg-[var(--surface)]"
              }`}
            />
            {errors.author && (
              <p
                id="pub-author-err"
                role="alert"
                className="text-xs font-medium text-[var(--danger-solid)]"
              >
                {errors.author.message}
              </p>
            )}
          </div>
        </div>

        {/* Optional Excerpt */}
        <div className="space-y-1.5">
          <label
            htmlFor="pub-excerpt"
            className="block text-sm font-semibold text-[var(--ink)]"
          >
            Ringkasan singkat (opsional)
          </label>
          <input
            id="pub-excerpt"
            type="text"
            {...register("excerpt")}
            placeholder="Jika dikosongkan, ringkasan akan diambil otomatis dari paragraf pembuka."
            className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)]"
          />
        </div>

        {/* Content Body */}
        <div className="space-y-1.5">
          <label
            htmlFor="pub-content"
            className="block text-sm font-semibold text-[var(--ink)]"
          >
            Isi publikasi{" "}
            <span className="text-xs font-normal text-[var(--ink-muted)]">
              (wajib saat terbit; pisahkan paragraf dengan baris kosong)
            </span>
          </label>
          <textarea
            id="pub-content"
            rows={8}
            {...register("content")}
            aria-invalid={Boolean(errors.content)}
            aria-describedby={errors.content ? "pub-content-err" : undefined}
            placeholder="Tulis isi catatan praktikum, liputan kegiatan, atau kajian teknis di sini..."
            className={`w-full rounded border px-3.5 py-2.5 text-sm leading-relaxed text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)] ${
              errors.content
                ? "border-[var(--danger-solid)] bg-[var(--danger-bg)] dark:bg-[var(--danger-bg)]"
                : "border-[var(--border-strong)] bg-white dark:bg-[var(--surface)]"
            }`}
          />
          {errors.content && (
            <p
              id="pub-content-err"
              role="alert"
              className="text-xs font-medium text-[var(--danger-solid)]"
            >
              {errors.content.message}
            </p>
          )}
        </div>

        {/* Optional Cover Image */}
        <Controller
          name="coverMediaId"
          control={control}
          render={({ field }) => (
            <MediaPicker
              label="Gambar pendukung artikel (opsional)"
              helperText="Pilih dari pustaka media atau unggah baru. Artikel tanpa gambar tetap tampil bersih."
              selectedMediaId={field.value}
              onSelect={field.onChange}
            />
          )}
        />

        {/* Optional References */}
        <div className="space-y-1.5">
          <label
            htmlFor="pub-references"
            className="block text-sm font-semibold text-[var(--ink)]"
          >
            Referensi (opsional, tulis satu referensi per baris)
          </label>
          <textarea
            id="pub-references"
            rows={3}
            {...register("referencesText")}
            placeholder="Contoh: Wills, B. A., & Finch, J. A. (2016). Mineral Processing Technology."
            className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)]"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--ink-muted)]">
            {canPublish ? (
              <>
                <strong>Simpan draf</strong> cukup dengan judul.{" "}
                <strong>Terbitkan</strong> memvalidasi judul, kategori, penulis,
                dan isi artikel.
              </>
            ) : (
              <>
                Peran <strong>Staff</strong>: Anda dapat menyusun dan menyimpan
                draf. Penerbitan dilakukan oleh Admin atau Superadmin.
              </>
            )}
          </p>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={submittingAction !== null}
              onClick={() => void runAction("draft")}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded border border-[var(--ink-muted)] bg-[var(--paper-muted)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--paper-muted)] disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>
                {submittingAction === "draft"
                  ? "Menyimpan draf..."
                  : "Simpan draf"}
              </span>
            </button>

            {canPublish && (
              <button
                type="submit"
                disabled={submittingAction !== null}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded bg-[var(--sme-blue)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)] disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submittingAction === "publish"
                    ? "Menerbitkan..."
                    : currentPub?.status === "published"
                      ? "Simpan & Terbitkan"
                      : "Terbitkan"}
                </span>
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

