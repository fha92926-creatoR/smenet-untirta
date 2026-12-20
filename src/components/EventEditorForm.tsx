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
import { EventDetailView } from "@/components/EventDetailView";
import { MediaPicker } from "@/components/MediaPicker";
import { StatusBadge } from "@/components/StatusBadge";
import { getEventStatusLabel } from "@/features/events/rules";
import {
  eventDraftSchema,
  eventPublishSchema,
  type EventFormValues,
} from "@/features/events/schema";
import { publishEvent, saveEventDraft } from "@/features/events/service";
import { EVENT_CATEGORIES, type Event } from "@/features/events/types";
import { getMediaAssetById } from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import {
  fromWibInputValue,
  slugify,
  toWibInputValue,
} from "@/lib/demo-clock";
import { useLiveWibClock } from "@/lib/use-live-wib-clock";

interface EventEditorFormProps {
  initialEvent?: Event | null;
  canPublish?: boolean;
}

function toDefaultValues(event?: Event | null): EventFormValues {
  if (!event) {
    return {
      title: "",
      category: "Seminar",
      startAtInput: "",
      registrationDeadlineInput: "",
      location: "",
      description: "",
      documentationSummary: "",
      posterMediaId: null,
      registrationMode: "info_only",
      registrationUrl: "",
      registrationNote: "",
    };
  }
  return {
    title: event.title,
    category: event.category,
    startAtInput: toWibInputValue(event.startAt),
    registrationDeadlineInput: toWibInputValue(event.registrationDeadline),
    location: event.location,
    description: event.description,
    documentationSummary: event.documentationSummary,
    posterMediaId: event.posterMediaId,
    registrationMode: event.registrationMode,
    registrationUrl: event.registrationUrl,
    registrationNote: event.registrationNote,
  };
}

export function EventEditorForm({
  initialEvent = null,
  canPublish = true,
}: EventEditorFormProps) {
  const [currentEvent, setCurrentEvent] = useState<Event | null>(initialEvent);
  const [showPreview, setShowPreview] = useState(false);
  const clock = useLiveWibClock();
  const referenceNow = clock.now ?? undefined;
  const [previewPoster, setPreviewPoster] = useState<MediaAsset | null>(null);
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
  } = useForm<EventFormValues>({
    defaultValues: toDefaultValues(initialEvent),
  });

  const watchedValues = useWatch({ control });
  const registrationMode = watchedValues.registrationMode ?? "info_only";
  const posterMediaId = watchedValues.posterMediaId ?? null;

  useEffect(() => {
    let active = true;
    if (!posterMediaId) return;
    void getMediaAssetById(posterMediaId).then((asset) => {
      if (active) setPreviewPoster(asset);
    });
    return () => {
      active = false;
    };
  }, [posterMediaId]);

  const resolvedPreviewPoster =
    posterMediaId && previewPoster?.id === posterMediaId ? previewPoster : null;

  const previewSlug = useMemo(() => {
    if (currentEvent) return currentEvent.slug;
    return slugify(watchedValues.title || "kegiatan-baru");
  }, [currentEvent, watchedValues.title]);

  const previewEventObject: Event = useMemo(
    () => ({
      id: currentEvent?.id ?? "preview-temp",
      slug: previewSlug,
      title: watchedValues.title ?? "",
      category: watchedValues.category ?? "Seminar",
      startAt: fromWibInputValue(watchedValues.startAtInput),
      registrationDeadline: fromWibInputValue(
        watchedValues.registrationDeadlineInput,
      ),
      location: watchedValues.location ?? "",
      description: watchedValues.description ?? "",
      documentationSummary: watchedValues.documentationSummary ?? "",
      status: currentEvent?.status ?? "draft",
      posterMediaId: watchedValues.posterMediaId ?? null,
      registrationMode: watchedValues.registrationMode ?? "info_only",
      registrationUrl: watchedValues.registrationUrl ?? "",
      registrationNote: watchedValues.registrationNote ?? "",
      isDemoFixture: currentEvent?.isDemoFixture ?? false,
      publishedAt: currentEvent?.publishedAt ?? null,
      createdAt: currentEvent?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
    [currentEvent, previewSlug, watchedValues],
  );

  const runAction = async (target: "draft" | "publish") => {
    clearErrors();
    setFeedback(null);

    if (target === "publish" && !canPublish) {
      setFeedback({
        kind: "error",
        message:
          "Akun berstatus Staff hanya dapat menyimpan draf. Minta Admin atau Superadmin untuk menerbitkan kegiatan.",
      });
      return;
    }

    const values = getValues();
    const schema = target === "publish" ? eventPublishSchema : eventDraftSchema;
    const parsed = schema.safeParse(values);

    if (!parsed.success) {
      let firstField: keyof EventFormValues | null = null;
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof EventFormValues | undefined;
        if (field) {
          if (!firstField) firstField = field;
          setError(field, { type: "manual", message: issue.message });
        }
      }
      if (firstField) {
        setFocus(firstField);
      }
      setFeedback({
        kind: "error",
        message:
          target === "publish"
            ? "Kegiatan belum dapat diterbitkan. Perbaiki kolom yang ditandai di bawah; isian Anda yang lain tetap tersimpan di formulir."
            : "Periksa kolom yang ditandai sebelum menyimpan draf.",
      });
      return;
    }

    setSubmittingAction(target);
    try {
      const saved =
        target === "publish"
          ? await publishEvent({ id: currentEvent?.id, values: parsed.data })
          : await saveEventDraft({ id: currentEvent?.id, values: parsed.data });

      const wasNew = !currentEvent;
      setCurrentEvent(saved);

      if (wasNew && typeof window !== "undefined") {
        window.history.replaceState(null, "", `/admin/events/${saved.id}`);
      }

      if (target === "draft") {
        setFeedback({
          kind: "draft",
          message:
            "Draf berhasil disimpan di perangkat ini. Kegiatan berstatus draf tidak ditampilkan di beranda, daftar publik, maupun URL publik sebelum diterbitkan.",
        });
      } else {
        setFeedback({
          kind: "published",
          message:
            "Kegiatan berhasil diterbitkan. Perubahan kini aktif pada beranda, daftar kegiatan, dan halaman detail publik.",
        });
      }
    } catch (err) {
      setFeedback({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat menyimpan kegiatan.",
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
          href="/admin/events"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sme-blue)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke daftar kegiatan</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {currentEvent && (
            <StatusBadge
              {...getEventStatusLabel(currentEvent, referenceNow)}
            />
          )}
          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-[var(--border-strong)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
          >
            {showPreview ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tutup pratinjau</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pratinjau halaman</span>
              </>
            )}
          </button>

          {currentEvent?.status === "published" && (
            <Link
              href={`/events/${currentEvent.slug}`}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded bg-[var(--sme-green)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--sme-green-dark)]"
            >
              <span>Lihat halaman publik</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Distinct Draft vs Published vs Error Feedback Banner */}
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

            {feedback.kind === "published" && currentEvent && (
              <Link
                href={`/events/${currentEvent.slug}`}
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

      {/* Optional Live Preview Panel */}
      {showPreview && (
        <section
          aria-label="Pratinjau halaman kegiatan"
          className="rounded border-2 border-[var(--sme-blue)] bg-[var(--paper)]"
        >
          <EventDetailView
            event={previewEventObject}
            poster={resolvedPreviewPoster}
            isPreview
          />
        </section>
      )}

      {/* Main Editor Form */}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void runAction("publish");
        }}
        className="space-y-6 rounded border border-[var(--border-hairline)] bg-white p-5 sm:p-6"
      >
        {/* Slug Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[var(--border-hairline)] bg-[var(--paper)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)]">
          <div className="flex items-center gap-2 min-w-0">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
            <span className="truncate">
              Alamat detail:{" "}
              <code className="font-mono font-semibold text-[var(--ink)]">
                /events/{previewSlug}
              </code>
            </span>
          </div>
          <span className="text-[var(--ink-muted)]">
            {currentEvent
              ? "Slug permanen tidak berubah saat judul disunting."
              : "Slug unik dibentuk otomatis saat pertama kali disimpan."}
          </span>
        </div>

        {/* Title & Category */}
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-8 space-y-1.5">
            <label
              htmlFor="evt-title"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              Judul kegiatan <span className="text-[var(--danger-text)]">*</span>
            </label>
            <input
              id="evt-title"
              type="text"
              {...register("title")}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "evt-title-err" : undefined}
              placeholder="Contoh: Kuliah Tamu Metalurgi Ekstraktif"
              className={`w-full rounded border px-3.5 py-2.5 text-sm text-[var(--ink)] ${
                errors.title
                  ? "border-[var(--danger-solid)] bg-[var(--danger-bg)]"
                  : "border-[var(--border-strong)] bg-white"
              }`}
            />
            {errors.title && (
              <p
                id="evt-title-err"
                role="alert"
                className="text-xs font-medium text-[var(--danger-solid)]"
              >
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="md:col-span-4 space-y-1.5">
            <label
              htmlFor="evt-category"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              Kategori
            </label>
            <select
              id="evt-category"
              {...register("category")}
              className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)]"
            >
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Schedule WIB & Registration Deadline WIB */}
        <div className="space-y-2">
          <p className="text-xs text-[var(--ink-muted)]">
            Waktu real-time WIB saat ini:{" "}
            <strong className="text-[var(--ink)] tabular-nums">
              {clock.fullLabel}
            </strong>
            . Jadwal sesudah waktu sekarang masuk bagian{" "}
            <strong>Mendatang</strong>; jadwal sebelumnya masuk bagian{" "}
            <strong>Arsip</strong>.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="evt-start"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                Jadwal pelaksanaan (WIB){" "}
                <span className="text-xs font-normal text-[var(--ink-muted)]">
                  (wajib saat terbit)
                </span>
              </label>
              <input
                id="evt-start"
                type="datetime-local"
                {...register("startAtInput")}
                aria-invalid={Boolean(errors.startAtInput)}
                aria-describedby={
                  errors.startAtInput ? "evt-start-err" : undefined
                }
                className={`w-full rounded border px-3.5 py-2.5 text-sm text-[var(--ink)] ${
                  errors.startAtInput
                    ? "border-[var(--danger-solid)] bg-[var(--danger-bg)]"
                    : "border-[var(--border-strong)] bg-white"
                }`}
              />
              {errors.startAtInput && (
                <p
                  id="evt-start-err"
                  role="alert"
                  className="text-xs font-medium text-[var(--danger-solid)]"
                >
                  {errors.startAtInput.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="evt-deadline"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                Tenggat pendaftaran (WIB){" "}
                <span className="text-xs font-normal text-[var(--ink-muted)]">
                  (opsional)
                </span>
              </label>
              <input
                id="evt-deadline"
                type="datetime-local"
                {...register("registrationDeadlineInput")}
                aria-invalid={Boolean(errors.registrationDeadlineInput)}
                aria-describedby={
                  errors.registrationDeadlineInput
                    ? "evt-deadline-err"
                    : "evt-deadline-hint"
                }
                className={`w-full rounded border px-3.5 py-2.5 text-sm text-[var(--ink)] ${
                  errors.registrationDeadlineInput
                    ? "border-[var(--danger-solid)] bg-[var(--danger-bg)]"
                    : "border-[var(--border-strong)] bg-white"
                }`}
              />
              {errors.registrationDeadlineInput ? (
                <p
                  id="evt-deadline-err"
                  role="alert"
                  className="text-xs font-medium text-[var(--danger-solid)]"
                >
                  {errors.registrationDeadlineInput.message}
                </p>
              ) : (
                <p id="evt-deadline-hint" className="text-xs text-[var(--ink-muted)]">
                  Tidak boleh melewati waktu pelaksanaan acara.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Location or Format */}
        <div className="space-y-1.5">
          <label
            htmlFor="evt-location"
            className="block text-sm font-semibold text-[var(--ink)]"
          >
            Lokasi atau format pelaksanaan{" "}
            <span className="text-xs font-normal text-[var(--ink-muted)]">
              (wajib saat terbit)
            </span>
          </label>
          <input
            id="evt-location"
            type="text"
            {...register("location")}
            aria-invalid={Boolean(errors.location)}
            aria-describedby={errors.location ? "evt-location-err" : undefined}
            placeholder="Contoh: Ruang Seminar Teknik Metalurgi FT UNTIRTA (Luring) atau Zoom Meeting (Daring)"
            className={`w-full rounded border px-3.5 py-2.5 text-sm text-[var(--ink)] ${
              errors.location
                ? "border-[var(--danger-solid)] bg-[var(--danger-bg)]"
                : "border-[var(--border-strong)] bg-white"
            }`}
          />
          {errors.location && (
            <p
              id="evt-location-err"
              role="alert"
              className="text-xs font-medium text-[var(--danger-solid)]"
            >
              {errors.location.message}
            </p>
          )}
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label
            htmlFor="evt-description"
            className="block text-sm font-semibold text-[var(--ink)]"
          >
            Deskripsi kegiatan{" "}
            <span className="text-xs font-normal text-[var(--ink-muted)]">
              (wajib saat terbit)
            </span>
          </label>
          <textarea
            id="evt-description"
            rows={5}
            {...register("description")}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "evt-description-err" : undefined
            }
            placeholder="Tuliskan topik utama, sasaran peserta, dan informasi penting bagi mahasiswa..."
            className={`w-full rounded border px-3.5 py-2.5 text-sm leading-relaxed text-[var(--ink)] ${
              errors.description
                ? "border-[var(--danger-solid)] bg-[var(--danger-bg)]"
                : "border-[var(--border-strong)] bg-white"
            }`}
          />
          {errors.description && (
            <p
              id="evt-description-err"
              role="alert"
              className="text-xs font-medium text-[var(--danger-solid)]"
            >
              {errors.description.message}
            </p>
          )}
        </div>

        {/* Poster Media Picker */}
        <Controller
          name="posterMediaId"
          control={control}
          render={({ field }) => (
            <MediaPicker
              label="Poster atau foto kegiatan (opsional)"
              helperText="Pilih dari pustaka tersimpan atau unggah gambar JPEG, PNG, atau WebP hingga 2 MB."
              selectedMediaId={field.value}
              onSelect={field.onChange}
            />
          )}
        />

        {/* Registration Configuration */}
        <fieldset className="space-y-4 rounded border border-[var(--border-hairline)] bg-[var(--paper)] p-4 sm:p-5">
          <legend className="sr-only">Pengaturan Pendaftaran Peserta</legend>
          <p
            aria-hidden="true"
            className="text-sm font-semibold text-[var(--ink)]"
          >
            Pengaturan Pendaftaran Peserta
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex cursor-pointer items-start gap-2.5 rounded border border-[var(--border-strong)] bg-white p-3.5 text-xs transition-colors has-[:checked]:border-[var(--sme-blue)] has-[:checked]:bg-[var(--sme-blue-soft)]/50">
              <input
                type="radio"
                value="info_only"
                {...register("registrationMode")}
                className="mt-0.5 shrink-0"
              />
              <span className="space-y-0.5">
                <strong className="block text-[var(--ink)]">
                  Informasional (tanpa tombol)
                </strong>
                <span className="block leading-relaxed text-[var(--ink-muted)]">
                  Menampilkan keterangan kehadiran tanpa tautan daftar.
                </span>
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 rounded border border-[var(--border-strong)] bg-white p-3.5 text-xs transition-colors has-[:checked]:border-[var(--sme-blue)] has-[:checked]:bg-[var(--sme-blue-soft)]/50">
              <input
                type="radio"
                value="external_url"
                {...register("registrationMode")}
                className="mt-0.5 shrink-0"
              />
              <span className="space-y-0.5">
                <strong className="block text-[var(--ink)]">
                  Tautan penyelenggara (URL)
                </strong>
                <span className="block leading-relaxed text-[var(--ink-muted)]">
                  Tombol Daftar aktif menuju URL web selama pendaftaran buka.
                </span>
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 rounded border border-[var(--border-strong)] bg-white p-3.5 text-xs transition-colors has-[:checked]:border-[var(--sme-blue)] has-[:checked]:bg-[var(--sme-blue-soft)]/50">
              <input
                type="radio"
                value="demo_preview"
                {...register("registrationMode")}
                className="mt-0.5 shrink-0"
              />
              <span className="space-y-0.5">
                <strong className="block text-[var(--ink)]">
                  Pratinjau demo lokal
                </strong>
                <span className="block leading-relaxed text-[var(--ink-muted)]">
                  Membuka panel simulasi pendaftaran lokal tanpa formulir asli.
                </span>
              </span>
            </label>
          </div>

          {registrationMode === "external_url" && (
            <div className="space-y-1.5">
              <label
                htmlFor="evt-reg-url"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                Tautan pendaftaran eksternal{" "}
                <span className="text-[var(--danger-text)]">*</span>
              </label>
              <input
                id="evt-reg-url"
                type="url"
                {...register("registrationUrl")}
                aria-invalid={Boolean(errors.registrationUrl)}
                aria-describedby={
                  errors.registrationUrl ? "evt-reg-url-err" : undefined
                }
                placeholder="https://contoh-penyelenggara.ac.id/pendaftaran"
                className={`w-full rounded border px-3.5 py-2.5 text-sm text-[var(--ink)] ${
                  errors.registrationUrl
                    ? "border-[var(--danger-solid)] bg-[var(--danger-bg)]"
                    : "border-[var(--border-strong)] bg-white"
                }`}
              />
              {errors.registrationUrl && (
                <p
                  id="evt-reg-url-err"
                  role="alert"
                  className="text-xs font-medium text-[var(--danger-solid)]"
                >
                  {errors.registrationUrl.message}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="evt-reg-note"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              Keterangan pendaftaran atau kehadiran (opsional)
            </label>
            <input
              id="evt-reg-note"
              type="text"
              {...register("registrationNote")}
              placeholder="Contoh: Terbuka untuk seluruh mahasiswa Teknik Metalurgi dan umum"
              className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2 text-sm text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)]"
            />
          </div>
        </fieldset>

        {/* Documentation Summary (optional for archive events) */}
        <div className="space-y-1.5">
          <label
            htmlFor="evt-doc"
            className="block text-sm font-semibold text-[var(--ink)]"
          >
            Ringkasan dokumentasi (opsional, tampil saat acara selesai)
          </label>
          <textarea
            id="evt-doc"
            rows={3}
            {...register("documentationSummary")}
            placeholder="Catatan hasil kegiatan, poin penting pemateri, atau ringkasan pasca acara..."
            className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)]"
          />
        </div>

        {/* Distinct Action Bar: Save Draft vs Publish */}
        <div className="flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--ink-muted)]">
            {canPublish ? (
              <>
                <strong>Simpan draf</strong> cukup dengan judul.{" "}
                <strong>Terbitkan</strong> memvalidasi judul, jadwal, lokasi,
                deskripsi, tenggat, dan tautan.
              </>
            ) : (
              <>
                Peran <strong>Staff</strong>: Anda dapat menyusun dan menyimpan
                draf. Penerbitan ke publik dilakukan oleh Admin atau Superadmin.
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
                    : currentEvent?.status === "published"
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
