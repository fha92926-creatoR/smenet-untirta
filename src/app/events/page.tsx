"use client";

import { ArrowRight, Calendar, FilterX, MapPin, Search } from "lucide-react";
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
  const [searchQuery, setSearchQuery] = useState("");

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

  const searchedEvents = filteredEvents.filter((evt) =>
    searchQuery === "" ||
    evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    evt.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    evt.location.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const { upcoming, archive } = partitionPublishedEvents(
    searchedEvents,
    referenceNow,
  );
  const hasAnyFiltered = upcoming.length > 0 || archive.length > 0;

  return (
    <PublicShell>
      <section className="border-b border-[var(--border-hairline)] bg-[var(--paper-muted)]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]">
            Agenda &amp; Rekam Jejak
          </p>
          <h1 className="mt-1.5 page-title text-[var(--ink)]">
            Kegiatan SMENET UNTIRTA
          </h1>
          <p className="mt-2.5 max-w-2xl text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
            Jadwal kuliah tamu, workshop laboratorium, kunjungan lapangan, dan
            rekrutmen chapter mengikuti waktu real-time WIB (
            <span className="font-semibold text-[var(--ink)] tabular-nums">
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
                        ? "border-[var(--sme-blue)] bg-[var(--sme-blue)] text-white"
                        : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
                    }`}
                  >
                    {category}
                  </button>
                );
              },
            )}
          </div>

          {/* Search Input */}
          <div className="mt-4 relative">
            <label htmlFor="search-events" className="sr-only">
              Cari kegiatan
            </label>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--ink-muted)]" aria-hidden="true" />
            <input
              id="search-events"
              type="search"
              placeholder="Cari judul, deskripsi, atau lokasi kegiatan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded border border-[var(--border-strong)] bg-[var(--surface)] pl-10 pr-4 py-2.5 text-sm text-[var(--ink)] placeholder-[var(--ink-muted)] focus:border-[var(--sme-blue)] focus:outline-none focus:ring-1 focus:ring-[var(--sme-blue)]"
              aria-label="Cari kegiatan"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-12">
        {error && (
          <div
            role="alert"
            className="rounded border border-[var(--sme-green-border)] bg-[var(--sme-green-soft)] p-4 text-sm text-[var(--sme-green)]"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            <div className="h-36 rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)]" />
            <div className="h-36 rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)]" />
          </div>
        ) : !hasAnyFiltered ? (
          <section
            aria-label="Hasil filter kosong"
            className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-8 text-center space-y-3"
          >
            <FilterX
              className="mx-auto h-7 w-7 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <h2 className="font-heading text-xl font-bold text-[var(--ink)]">
              Belum ada kegiatan pada kategori {selectedCategory}
            </h2>
            <p className="mx-auto max-w-md text-sm text-[var(--ink-secondary)]">
              Tidak ditemukan kegiatan terbit yang cocok dengan filter kategori
              terpilih. Hapus filter untuk menampilkan seluruh agenda mendatang
              dan arsip.
            </p>
            {selectedCategory !== "Semua" && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("Semua")}
                  className="inline-flex min-h-[44px] items-center justify-center rounded bg-[var(--sme-blue)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
                >
                  Hapus filter
                </button>
              </div>
            )}
            {searchQuery && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="inline-flex min-h-[44px] items-center justify-center rounded border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
                >
                  Hapus pencarian
                </button>
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Mendatang */}
            <section aria-labelledby="bagian-mendatang" className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[var(--ink)] pb-2.5">
                <h2
                  id="bagian-mendatang"
                  className="section-title text-[var(--ink)]"
                >
                  Mendatang ({upcoming.length})
                </h2>
                <span className="text-xs font-medium text-[var(--ink-muted)]">
                  Diurutkan dari jadwal terdekat (WIB)
                </span>
              </div>

              {upcoming.length === 0 ? (
                <div className="rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)] p-5 text-sm text-[var(--ink-secondary)]">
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
                <ul className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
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
                              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]">
                                {evt.category}
                              </span>
                              <StatusBadge label={badge.label} tone={badge.tone} />
                              {evt.isDemoFixture && (
                                <span className="text-xs text-[var(--ink-muted)]">
                                  · Data contoh
                                </span>
                              )}
                            </div>

                            <h3 className="text-xl font-semibold leading-snug text-[var(--ink)] sm:text-2xl">
                              <Link
                                href={`/events/${evt.slug}`}
                                className="hover:text-[var(--sme-blue)] hover:underline"
                              >
                                {evt.title}
                              </Link>
                            </h3>

                            <div className="flex flex-col gap-1.5 text-sm text-[var(--ink-secondary)]">
                              <p className="inline-flex items-center gap-2 font-semibold">
                                <Calendar
                                  className="h-4 w-4 shrink-0 text-[var(--sme-blue)]"
                                  aria-hidden="true"
                                />
                                <span>{formatDateTimeWib(evt.startAt)}</span>
                              </p>
                              <p className="inline-flex items-center gap-2 text-[var(--ink-secondary)]">
                                <MapPin
                                  className="h-4 w-4 shrink-0 text-[var(--sme-blue)]"
                                  aria-hidden="true"
                                />
                                <span>{evt.location}</span>
                              </p>
                            </div>

                            <p className="line-clamp-2 text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
                              {evt.description}
                            </p>

                            <div className="pt-1">
                              <Link
                                href={`/events/${evt.slug}`}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded bg-[var(--sme-blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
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
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--ink)] pb-2.5">
                <h2
                  id="bagian-arsip"
                  className="section-title text-[var(--ink)]"
                >
                  Arsip ({archive.length})
                </h2>
                <span className="text-xs font-medium text-[var(--ink-muted)]">
                  Kegiatan selesai dan dokumentasi
                </span>
              </div>

              {archive.length === 0 ? (
                <p className="text-sm text-[var(--ink-muted)]">
                  Belum ada kegiatan arsip pada kategori ini.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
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
                              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                                {evt.category}
                              </span>
                              <StatusBadge label="Selesai" tone="past" />
                            </div>
                            <h3 className="text-xl font-semibold text-[var(--ink)]">
                              <Link
                                href={`/events/${evt.slug}`}
                                className="hover:text-[var(--sme-blue)] hover:underline"
                              >
                                {evt.title}
                              </Link>
                            </h3>
                            <p className="text-sm text-[var(--ink-secondary)]">
                              {formatDateTimeWib(evt.startAt)} · {evt.location}
                            </p>
                            <div className="pt-1">
                              <Link
                                href={`/events/${evt.slug}`}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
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