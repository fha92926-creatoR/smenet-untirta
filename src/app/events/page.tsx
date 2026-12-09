"use client";

import { ArrowRight, Calendar, FilterX, MapPin } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { EditorialMedia } from "@/components/EditorialMedia";
import { PublicShell } from "@/components/PublicShell";
import { StatusBadge } from "@/components/StatusBadge";
import {
  getEventStatusLabel,
  partitionPublishedEvents,
} from "@/features/events/rules";
import { listPublishedEvents } from "@/features/events/service";
import {
  EVENT_CATEGORIES,
  type Event,
  type EventCategory,
} from "@/features/events/types";
import { getMediaMap } from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import { formatDateTimeWib } from "@/lib/demo-clock";
import { useLiveWibClock } from "@/lib/use-live-wib-clock";
import { useSmenetQuery } from "@/lib/use-smenet-data";

type CategoryFilter = "Semua" | EventCategory;

interface EventsPayload {
  events: Event[];
  mediaMap: Map<string, MediaAsset>;
}

export default function EventsPage() {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("Semua");

  const fetcher = useCallback(async (): Promise<EventsPayload> => {
    const [events, mediaMap] = await Promise.all([
      listPublishedEvents(),
      getMediaMap(),
    ]);
    return { events, mediaMap };
  }, []);

  const { data, loading, error } = useSmenetQuery(fetcher);
  const clock = useLiveWibClock();
  const referenceNow = clock.now ?? undefined;

  const filteredEvents =
    data?.events.filter((evt) =>
      selectedCategory === "Semua" ? true : evt.category === selectedCategory,
    ) ?? [];

  const { upcoming, archive } = partitionPublishedEvents(
    filteredEvents,
    referenceNow,
  );
  const hasAnyFiltered = upcoming.length > 0 || archive.length > 0;

  return (
    <PublicShell>
      <section className="border-b border-[#DDD9D0] bg-[#FAF9F6]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6]">
            Agenda &amp; Rekam Jejak
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold text-[#1A232B] sm:text-4xl">
            Kegiatan SMENET UNTIRTA
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#42505C]">
            Jadwal kuliah tamu, workshop laboratorium, kunjungan lapangan, dan
            rekrutmen chapter mengikuti waktu real-time WIB (
            <span className="font-semibold text-[#1A232B] tabular-nums">
              {clock.compactLabel}
            </span>
            ).
          </p>

          {/* Category Filter */}
          <div
            role="group"
            aria-label="Filter kategori kegiatan"
            className="mt-5 flex flex-wrap gap-2"
          >
            {(["Semua", ...EVENT_CATEGORIES] as CategoryFilter[]).map(
              (category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    aria-pressed={active}
                    className={`min-h-[40px] rounded border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                      active
                        ? "border-[#006AA6] bg-[#006AA6] text-white"
                        : "border-[#C8C3B8] bg-white text-[#2E3A44] hover:border-[#006AA6] hover:text-[#006AA6]"
                    }`}
                  >
                    {category}
                  </button>
                );
              },
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-12">
        {error && (
          <div
            role="alert"
            className="rounded border border-[#E0B4B4] bg-[#FDF2F2] p-4 text-sm text-[#7A2020]"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            <div className="h-36 rounded border border-[#DDD9D0] bg-[#F3F1EB]" />
            <div className="h-36 rounded border border-[#DDD9D0] bg-[#F3F1EB]" />
          </div>
        ) : !hasAnyFiltered ? (
          <section
            aria-label="Hasil filter kosong"
            className="rounded border border-[#DDD9D0] bg-white p-8 text-center space-y-3"
          >
            <FilterX
              className="mx-auto h-7 w-7 text-[#5C6975]"
              aria-hidden="true"
            />
            <h2 className="font-heading text-xl font-bold text-[#1A232B]">
              Belum ada kegiatan pada kategori {selectedCategory}
            </h2>
            <p className="mx-auto max-w-md text-sm text-[#42505C]">
              Tidak ditemukan kegiatan terbit yang cocok dengan filter kategori
              terpilih. Hapus filter untuk menampilkan seluruh agenda mendatang
              dan arsip.
            </p>
            {selectedCategory !== "Semua" && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("Semua")}
                  className="inline-flex min-h-[44px] items-center justify-center rounded bg-[#006AA6] px-5 py-2 text-sm font-semibold text-white hover:bg-[#005282]"
                >
                  Hapus filter
                </button>
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Mendatang */}
            <section aria-labelledby="bagian-mendatang" className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#1A232B] pb-2.5">
                <h2
                  id="bagian-mendatang"
                  className="font-heading text-2xl font-bold text-[#1A232B]"
                >
                  Mendatang ({upcoming.length})
                </h2>
                <span className="text-xs font-medium text-[#5C6975]">
                  Diurutkan dari jadwal terdekat (WIB)
                </span>
              </div>

              {upcoming.length === 0 ? (
                <div className="rounded border border-[#DDD9D0] bg-[#F3F1EB] p-5 text-sm text-[#42505C]">
                  Tidak ada kegiatan mendatang
                  {selectedCategory !== "Semua"
                    ? ` pada kategori ${selectedCategory}`
                    : ""}{" "}
                  setelah waktu saat ini (
                  <span className="tabular-nums">{clock.compactLabel}</span>).
                  Lihat dokumentasi kegiatan sebelumnya pada bagian Arsip di
                  bawah.
                </div>
              ) : (
                <ul className="divide-y divide-[#DDD9D0] border-b border-[#DDD9D0]">
                  {upcoming.map((evt) => {
                    const poster = evt.posterMediaId
                      ? data?.mediaMap.get(evt.posterMediaId) ?? null
                      : null;
                    const badge = getEventStatusLabel(evt, referenceNow);
                    return (
                      <li key={evt.id} className="py-6 first:pt-2">
                        <article className="grid gap-5 md:grid-cols-12 md:items-start">
                          <div className="md:col-span-4">
                            <Link
                              href={`/events/${evt.slug}`}
                              tabIndex={-1}
                              aria-hidden="true"
                              className="block"
                            >
                              <EditorialMedia
                                asset={poster}
                                aspectClass="aspect-[16/10]"
                                showCaption={false}
                                fallbackTitle={evt.category}
                              />
                            </Link>
                          </div>
                          <div className="md:col-span-8 space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6]">
                                {evt.category}
                              </span>
                              <StatusBadge label={badge.label} tone={badge.tone} />
                              {evt.isDemoFixture && (
                                <span className="text-xs text-[#5C6975]">
                                  · Data contoh
                                </span>
                              )}
                            </div>

                            <h3 className="font-heading text-xl font-bold leading-snug text-[#1A232B] sm:text-2xl">
                              <Link
                                href={`/events/${evt.slug}`}
                                className="hover:text-[#006AA6] hover:underline"
                              >
                                {evt.title}
                              </Link>
                            </h3>

                            <div className="flex flex-col gap-1.5 text-sm text-[#2E3A44]">
                              <p className="inline-flex items-center gap-2 font-semibold">
                                <Calendar
                                  className="h-4 w-4 shrink-0 text-[#006AA6]"
                                  aria-hidden="true"
                                />
                                <span>{formatDateTimeWib(evt.startAt)}</span>
                              </p>
                              <p className="inline-flex items-center gap-2 text-[#42505C]">
                                <MapPin
                                  className="h-4 w-4 shrink-0 text-[#006AA6]"
                                  aria-hidden="true"
                                />
                                <span>{evt.location}</span>
                              </p>
                            </div>

                            <p className="line-clamp-2 text-sm leading-relaxed text-[#42505C]">
                              {evt.description}
                            </p>

                            <div className="pt-1">
                              <Link
                                href={`/events/${evt.slug}`}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded bg-[#006AA6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005282]"
                              >
                                <span>Lihat kegiatan</span>
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                              </Link>
                            </div>
                          </div>
                        </article>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Arsip */}
            <section aria-labelledby="bagian-arsip" className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1A232B] pb-2.5">
                <h2
                  id="bagian-arsip"
                  className="font-heading text-2xl font-bold text-[#1A232B]"
                >
                  Arsip ({archive.length})
                </h2>
                <span className="text-xs font-medium text-[#5C6975]">
                  Kegiatan selesai dan dokumentasi
                </span>
              </div>

              {archive.length === 0 ? (
                <p className="text-sm text-[#5C6975]">
                  Belum ada kegiatan arsip pada kategori ini.
                </p>
              ) : (
                <ul className="divide-y divide-[#DDD9D0] border-b border-[#DDD9D0]">
                  {archive.map((evt) => {
                    const poster = evt.posterMediaId
                      ? data?.mediaMap.get(evt.posterMediaId) ?? null
                      : null;
                    const hasDoc = evt.documentationSummary.trim().length > 0;
                    return (
                      <li key={evt.id} className="py-5">
                        <article className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-heading text-xs font-bold uppercase tracking-wider text-[#5C6975]">
                                {evt.category}
                              </span>
                              <StatusBadge label="Selesai" tone="past" />
                            </div>
                            <h3 className="font-heading text-xl font-bold text-[#1A232B]">
                              <Link
                                href={`/events/${evt.slug}`}
                                className="hover:text-[#006AA6] hover:underline"
                              >
                                {evt.title}
                              </Link>
                            </h3>
                            <p className="text-sm text-[#42505C]">
                              {formatDateTimeWib(evt.startAt)} · {evt.location}
                            </p>
                            <div className="pt-1">
                              <Link
                                href={`/events/${evt.slug}`}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[#C8C3B8] bg-white px-4 py-2 text-sm font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
                              >
                                <span>
                                  {hasDoc ? "Lihat dokumentasi" : "Baca ringkasan"}
                                </span>
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                              </Link>
                            </div>
                          </div>

                          {poster && (
                            <Link
                              href={`/events/${evt.slug}`}
                              tabIndex={-1}
                              aria-hidden="true"
                              className="block w-full shrink-0 sm:w-44"
                            >
                              <EditorialMedia
                                asset={poster}
                                aspectClass="aspect-[16/10]"
                                showCaption={false}
                              />
                            </Link>
                          )}
                        </article>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </PublicShell>
  );
}
