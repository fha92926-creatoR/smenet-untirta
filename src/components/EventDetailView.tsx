"use client";

import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Clock,
  FileText,
  Info,
  MapPin,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EditorialMedia } from "@/components/EditorialMedia";
import { StatusBadge } from "@/components/StatusBadge";
import {
  getEventRegistrationStatus,
  getEventStatusLabel,
  getEventTimeBucket,
} from "@/features/events/rules";
import type { Event } from "@/features/events/types";
import type { MediaAsset } from "@/features/media/types";
import { formatDateTimeWib } from "@/lib/demo-clock";
import { useLiveWibClock } from "@/lib/use-live-wib-clock";

interface EventDetailViewProps {
  event: Event;
  poster?: MediaAsset | null;
  isPreview?: boolean;
  backHref?: string;
  backLabel?: string;
}

function getHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export function EventDetailView({
  event,
  poster,
  isPreview = false,
  backHref = "/events",
  backLabel = "Kembali ke daftar kegiatan",
}: EventDetailViewProps) {
  const [previewPanelOpen, setPreviewPanelOpen] = useState(false);
  const clock = useLiveWibClock();
  const referenceNow = clock.now ?? undefined;

  const timeBucket = getEventTimeBucket(event, referenceNow);
  const regStatus = getEventRegistrationStatus(event, referenceNow);
  const badge = getEventStatusLabel(event, referenceNow);
  const paragraphs = event.description
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const docParagraphs = event.documentationSummary
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      {!isPreview && (
        <div className="mb-6">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006AA6] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>
        </div>
      )}

      {isPreview && (
        <div className="mb-6 rounded border border-[#BCDCEE] bg-[#EAF4FA] px-4 py-3 text-sm text-[#005282]">
          <p className="font-semibold">Mode Pratinjau Admin</p>
          <p className="mt-0.5 text-xs">
            Tampilan ini memperlihatkan bagaimana halaman detail akan terbaca di
            publik. Konten berstatus draf tetap tidak dapat diakses melalui URL
            publik <code className="font-mono">/events/{event.slug}</code>{" "}
            sebelum diterbitkan.
          </p>
        </div>
      )}

      <header className="space-y-4 border-b border-[#DDD9D0] pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6]">
            {event.category}
          </span>
          <StatusBadge label={badge.label} tone={badge.tone} />
          {event.isDemoFixture && (
            <span className="rounded border border-[#D6D1C7] bg-[#F3F1EB] px-2 py-0.5 text-xs text-[#5C6975]">
              Data contoh demo
            </span>
          )}
        </div>

        <h1 className="font-heading text-2xl font-bold leading-tight text-[#1A232B] sm:text-4xl">
          {event.title || "(Judul belum diisi)"}
        </h1>

        <dl className="grid gap-3 pt-2 text-sm sm:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded border border-[#DDD9D0] bg-white p-3.5">
            <Calendar
              className="mt-0.5 h-4 w-4 shrink-0 text-[#006AA6]"
              aria-hidden="true"
            />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#5C6975]">
                Jadwal Pelaksanaan (WIB)
              </dt>
              <dd className="mt-0.5 font-semibold text-[#1A232B]">
                {formatDateTimeWib(event.startAt)}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded border border-[#DDD9D0] bg-white p-3.5">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-[#006AA6]"
              aria-hidden="true"
            />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#5C6975]">
                Lokasi atau Format
              </dt>
              <dd className="mt-0.5 font-semibold text-[#1A232B]">
                {event.location || "Lokasi belum dilengkapi"}
              </dd>
            </div>
          </div>
        </dl>

        {event.registrationDeadline && (
          <div className="flex items-center gap-2 text-sm text-[#42505C]">
            <Clock className="h-4 w-4 shrink-0 text-[#507B1B]" aria-hidden="true" />
            <span>
              Batas pendaftaran:{" "}
              <strong className="text-[#1A232B]">
                {formatDateTimeWib(event.registrationDeadline)}
              </strong>
            </span>
          </div>
        )}
      </header>

      {/* Poster */}
      {poster && (
        <div className="mt-6">
          <EditorialMedia asset={poster} aspectClass="aspect-[16/9]" priority />
        </div>
      )}

      {/* Registration / Action Panel */}
      <section
        aria-label="Status pendaftaran dan tindakan"
        className="mt-6 rounded border border-[#DDD9D0] bg-white p-5"
      >
        {timeBucket === "past" ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#42505C]" aria-hidden="true" />
              <h2 className="font-heading text-base font-bold text-[#1A232B]">
                Kegiatan Telah Selesai
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#42505C]">
              Acara ini telah berlangsung sebelum waktu saat ini (
              <span className="tabular-nums">{clock.compactLabel}</span>) dan
              kini tersimpan pada bagian Arsip Kegiatan.
            </p>
          </div>
        ) : regStatus === "closed" ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label="Pendaftaran ditutup" tone="closed" />
              <span className="text-xs font-medium text-[#5C6975]">
                Kegiatan masih akan berlangsung sesuai jadwal
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#42505C]">
              Batas pendaftaran telah berakhir per{" "}
              <span className="tabular-nums">{clock.compactLabel}</span>.
              Peserta yang sudah terdaftar tetap dapat mengikuti acara pada{" "}
              <strong className="text-[#1A232B]">
                {formatDateTimeWib(event.startAt)}
              </strong>
              .
            </p>
          </div>
        ) : regStatus === "open_external" ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 className="font-heading text-base font-bold text-[#1A232B]">
                Pendaftaran Peserta
              </h2>
              <p className="text-sm text-[#42505C]">
                {event.registrationNote ||
                  `Pendaftaran diteruskan ke halaman resmi penyelenggara (${getHostname(event.registrationUrl)}).`}
              </p>
            </div>
            <a
              href={event.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded bg-[#006AA6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005282] transition-colors"
            >
              <span>Daftar</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        ) : regStatus === "open_demo_preview" ? (
          <div className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <h2 className="font-heading text-base font-bold text-[#1A232B]">
                  Pendaftaran Peserta (Simulasi Demo)
                </h2>
                <p className="text-sm text-[#42505C]">
                  {event.registrationNote ||
                    "Kegiatan contoh ini menggunakan panel pratinjau pendaftaran lokal tanpa mengirim data ke formulir eksternal."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPanelOpen((prev) => !prev)}
                aria-expanded={previewPanelOpen}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded bg-[#006AA6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005282] transition-colors"
              >
                <span>Pratinjau pendaftaran</span>
              </button>
            </div>

            {previewPanelOpen && (
              <div
                role="region"
                aria-label="Panel pratinjau pendaftaran lokal"
                className="rounded border border-[#BCDCEE] bg-[#EAF4FA] p-4 text-sm text-[#1A232B]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <p className="font-heading text-sm font-bold text-[#005282]">
                      Panel Simulasi Pendaftaran Lokal
                    </p>
                    <p className="leading-relaxed text-[#2E3A44]">
                      Pada prototipe P0 ini tidak ada pengiriman data peserta
                      sungguhan. Ketika pengurus mengisi tautan formulir
                      penyelenggara (URL web resmi) di dashboard admin, tombol
                      ini otomatis berubah menjadi tombol{" "}
                      <strong>Daftar</strong> yang mengarah ke tautan tersebut.
                    </p>
                    <p className="text-xs text-[#42505C]">
                      Pengolahan data registrasi peserta internal di dalam
                      aplikasi direncanakan pada tahap P1 bersama Supabase Auth
                      dan PostgreSQL.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewPanelOpen(false)}
                    aria-label="Tutup panel pratinjau pendaftaran"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#BCDCEE] bg-white text-[#005282] hover:bg-[#FAF9F6]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-start gap-3">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-[#006AA6]"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h2 className="font-heading text-base font-bold text-[#1A232B]">
                Informasi Kehadiran
              </h2>
              <p className="text-sm leading-relaxed text-[#42505C]">
                {event.registrationNote ||
                  "Kegiatan ini bersifat informasional dan tidak memerlukan tautan pendaftaran terpisah."}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Main Description */}
      <section aria-labelledby="deskripsi-kegiatan" className="mt-8 space-y-4">
        <h2
          id="deskripsi-kegiatan"
          className="font-heading text-xl font-bold text-[#1A232B]"
        >
          Ringkasan Kegiatan
        </h2>
        {paragraphs.length > 0 ? (
          <div className="space-y-4 text-base leading-relaxed text-[#2E3A44]">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        ) : (
          <p className="text-sm italic text-[#5C6975]">
            Deskripsi kegiatan belum dilengkapi.
          </p>
        )}
      </section>

      {/* Documentation Summary for Past Events */}
      {timeBucket === "past" && (
        <section
          aria-labelledby="dokumentasi-kegiatan"
          className="mt-8 rounded border border-[#DDD9D0] bg-[#F3F1EB] p-5 sm:p-6 space-y-3"
        >
          <h2
            id="dokumentasi-kegiatan"
            className="font-heading text-lg font-bold text-[#1A232B]"
          >
            Dokumentasi &amp; Catatan Pelaksanaan
          </h2>
          {docParagraphs.length > 0 ? (
            <div className="space-y-3 text-sm leading-relaxed text-[#2E3A44] sm:text-base">
              {docParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#42505C]">
              Ringkasan dokumentasi lanjutan akan ditambahkan pengurus pada
              pembaruan arsip berikutnya.
            </p>
          )}
        </section>
      )}
    </article>
  );
}
