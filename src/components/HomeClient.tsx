"use client";

import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Clock,
  MapPin,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useCallback } from "react";
import { EditorialMedia } from "@/components/EditorialMedia";
import { OFFICIAL_INSTAGRAM_URL, PublicShell } from "@/components/PublicShell";
import { StatusBadge } from "@/components/StatusBadge";
import {
  getEventStatusLabel,
  selectHomeAgendaEvent,
} from "@/features/events/rules";
import { listPublishedEvents } from "@/features/events/service";
import type { Event } from "@/features/events/types";
import { getMediaMap } from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import { listPublishedPublications } from "@/features/publications/service";
import type { Publication } from "@/features/publications/types";
import { formatDateTimeWib, formatDateWib } from "@/lib/demo-clock";
import { useLiveWibClock } from "@/lib/use-live-wib-clock";
import { useSmenetQuery } from "@/lib/use-smenet-data";

interface HomePayload {
  events: Event[];
  publications: Publication[];
  mediaMap: Map<string, MediaAsset>;
}

export function HomeClient() {
  const fetcher = useCallback(async (): Promise<HomePayload> => {
    const [events, publications, mediaMap] = await Promise.all([
      listPublishedEvents(),
      listPublishedPublications(),
      getMediaMap(),
    ]);
    return { events, publications, mediaMap };
  }, []);

  const { data, loading, error } = useSmenetQuery(fetcher);
  const clock = useLiveWibClock();
  const referenceNow = clock.now ?? undefined;

  const selection = data
    ? selectHomeAgendaEvent(data.events, referenceNow)
    : null;
  const featuredEvent = selection?.event ?? null;
  const featuredMedia =
    featuredEvent?.posterMediaId && data
      ? data.mediaMap.get(featuredEvent.posterMediaId) ?? null
      : null;
  const fallbackHeroMedia =
    data?.mediaMap.get("media-seminar-metalurgi") ??
    data?.mediaMap.values().next().value ??
    null;

  const latestPublications = data ? data.publications.slice(0, 2) : [];

  return (
    <PublicShell>
      {/* Masthead / Chapter Identity */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--paper)]">
        <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-3xl space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]">
                Society for Mining, Metallurgy &amp; Exploration · Sultan Ageng
                Tirtayasa University
              </p>
              <h1 className="hero-title text-[var(--ink)]">
                SMENET UNTIRTA Student Chapter
              </h1>
              <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
                Buletin kegiatan akademik, kajian pertambangan, metalurgi, dan
                eksplorasi mahasiswa Teknik UNTIRTA.
              </p>
            </div>
            <div className="shrink-0">
              <span
                aria-label="Waktu Indonesia Barat saat ini"
                className="inline-flex items-center gap-2 rounded border border-[var(--border-strong)] bg-[var(--paper-muted)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] tabular-nums"
              >
                <span
                  className="h-2 w-2 rounded-full bg-[var(--sme-green)]"
                  aria-hidden="true"
                />
                <Clock className="h-3.5 w-3.5 text-[var(--sme-blue)]" aria-hidden="true" />
                <span>{clock.fullLabel}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Hero: Desktop Photo (left) + Agenda Panel (right); Mobile Agenda Panel FIRST before Photo */}
      <section aria-labelledby="judul-agenda-utama" className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
        {error && (
          <div
            role="alert"
            className="mb-6 rounded border border-[var(--sme-green-border)] bg-[var(--sme-green-soft)] p-4 text-sm text-[var(--sme-green)]"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-64 rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)] lg:col-span-7" />
            <div className="h-64 rounded border border-[var(--border-hairline)] bg-[var(--surface)] lg:col-span-5" />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
            {/* Agenda Panel: order-1 on mobile (appears BEFORE large photo), order-2 on desktop (right side) */}
            <div className="order-1 lg:order-2 lg:col-span-5">
              <div className="rounded border border-[var(--border-hairline)] border-t-4 border-t-[var(--sme-blue)] bg-[var(--surface)] p-5 sm:p-6">
                {selection?.kind === "upcoming" && featuredEvent ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        id="judul-agenda-utama"
                        className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]"
                      >
                        Agenda Terdekat
                      </span>
                      <StatusBadge
                        {...getEventStatusLabel(featuredEvent, referenceNow)}
                      />
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                        {featuredEvent.category}
                        {featuredEvent.isDemoFixture ? " · Data contoh" : ""}
                      </p>
                      <h2 className="text-xl font-semibold leading-snug text-[var(--ink)] sm:text-2xl">
                        <Link
                          href={`/events/${featuredEvent.slug}`}
                          className="hover:text-[var(--sme-blue)] hover:underline"
                        >
                          {featuredEvent.title}
                        </Link>
                      </h2>
                    </div>

                    <dl className="space-y-2.5 border-y border-[var(--border-hairline)] py-3.5 text-sm text-[var(--ink)]">
                      <div className="flex items-start gap-2.5">
                        <Calendar
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sme-blue)]"
                          aria-hidden="true"
                        />
                        <div>
                          <dt className="sr-only">Waktu pelaksanaan</dt>
                          <dd className="font-semibold text-[var(--ink)]">
                            {formatDateTimeWib(featuredEvent.startAt)}
                          </dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sme-blue)]"
                          aria-hidden="true"
                        />
                        <div>
                          <dt className="sr-only">Lokasi atau format</dt>
                          <dd>{featuredEvent.location}</dd>
                        </div>
                      </div>
                      {featuredEvent.registrationDeadline && (
                        <div className="flex items-start gap-2.5 text-xs text-[var(--ink-muted)]">
                          <Clock
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--sme-green)]"
                            aria-hidden="true"
                          />
                          <div>
                            <dt className="inline font-semibold text-[var(--ink-secondary)]">
                              Tenggat pendaftaran:{" "}
                            </dt>
                            <dd className="inline">
                              {formatDateTimeWib(featuredEvent.registrationDeadline)}
                            </dd>
                          </div>
                        </div>
                      )}
                    </dl>

                    <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
                      <Link
                        href={`/events/${featuredEvent.slug}`}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded bg-[var(--sme-blue)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)] transition-colors"
                      >
                        <span>Lihat kegiatan</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/events"
                        className="inline-flex min-h-[44px] items-center justify-center rounded border border-[var(--border-strong)] bg-[var(--paper)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)] transition-colors"
                      >
                        Semua kegiatan
                      </Link>
                    </div>
                  </div>
                ) : selection?.kind === "latest_archive" && featuredEvent ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        id="judul-agenda-utama"
                        className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
                      >
                        Belum Ada Agenda Mendatang
                      </span>
                      <StatusBadge label="Arsip terbaru" tone="past" />
                    </div>

                    <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
                      Seluruh agenda terjadwal telah selesai dilaksanakan. Anda
                      dapat membaca ringkasan kegiatan terakhir di bawah ini.
                    </p>

                    <div className="space-y-1.5 border-y border-[var(--border-hairline)] py-3.5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                        {featuredEvent.category} · {formatDateWib(featuredEvent.startAt)}
                      </p>
                      <h2 className="text-xl font-semibold leading-snug text-[var(--ink)]">
                        <Link
                          href={`/events/${featuredEvent.slug}`}
                          className="hover:text-[var(--sme-blue)] hover:underline"
                        >
                          {featuredEvent.title}
                        </Link>
                      </h2>
                      <p className="text-sm text-[var(--ink-secondary)]">{featuredEvent.location}</p>
                    </div>

                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                      <Link
                        href={`/events/${featuredEvent.slug}`}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded bg-[var(--sme-blue)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)] transition-colors"
                      >
                        <span>Lihat dokumentasi</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/events"
                        className="inline-flex min-h-[44px] items-center justify-center rounded border border-[var(--border-strong)] bg-[var(--paper)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
                      >
                        Buka arsip kegiatan
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <span
                      id="judul-agenda-utama"
                      className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
                    >
                      Agenda Chapter
                    </span>
                    <h2 className="text-xl font-semibold text-[var(--ink)]">
                      Belum ada kegiatan terbit saat ini
                    </h2>
                    <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
                      Pembaruan jadwal kuliah tamu, workshop, atau OPREC akan
                      ditampilkan segera setelah diterbitkan oleh pengurus.
                    </p>
                    <Link
                      href="/events"
                      className="inline-flex min-h-[44px] items-center justify-center rounded border border-[var(--sme-blue)] px-4 py-2 text-sm font-semibold text-[var(--sme-blue)] hover:bg-[var(--sme-blue-soft)]"
                    >
                      Lihat halaman kegiatan
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Editorial Photo: order-2 on mobile (after Agenda Panel), order-1 on desktop (left side) */}
            <div className="order-2 lg:order-1 lg:col-span-7">
              <EditorialMedia
                asset={featuredMedia ?? fallbackHeroMedia}
                aspectClass="aspect-[16/10]"
                priority
                fallbackTitle="Dokumentasi kegiatan SMENET UNTIRTA"
              />
            </div>
          </div>
        )}
      </section>

      {/* Section 2: Publikasi Terbaru (Reading List Style) */}
      <section
        aria-labelledby="judul-publikasi-terbaru"
        className="mx-auto mt-12 max-w-6xl px-4 sm:mt-16 sm:px-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-[var(--ink)] pb-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-green)]">
              Buletin &amp; Catatan Keilmuan
            </p>
            <h2
              id="judul-publikasi-terbaru"
              className="mt-1 section-title text-[var(--ink)]"
            >
              Publikasi Terbaru
            </h2>
          </div>
          <Link
            href="/publications"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--sme-blue)] hover:underline"
          >
            <span>Semua publikasi</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="divide-y divide-[var(--border-hairline)] py-4">
            <div className="h-28 bg-[var(--paper-muted)] my-3 rounded" />
            <div className="h-28 bg-[var(--paper-muted)] my-3 rounded" />
          </div>
        ) : latestPublications.length === 0 ? (
          <p className="py-8 text-sm text-[var(--ink-muted)]">
            Belum ada publikasi yang diterbitkan.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-hairline)]">
            {latestPublications.map((pub) => {
              const cover =
                pub.coverMediaId && data
                  ? data.mediaMap.get(pub.coverMediaId) ?? null
                  : null;
              return (
                <li key={pub.id} className="py-6">
                  <article className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[var(--ink-muted)]">
                        <span className="uppercase tracking-wide text-[var(--sme-blue)]">
                          {pub.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={pub.publishedAt ?? undefined}>
                          {formatDateWib(pub.publishedAt)}
                        </time>
                        {pub.isDemoFixture && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Data contoh</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-editorial text-2xl font-normal leading-[1.18] text-[var(--ink)] sm:text-[1.85rem]">
                        <Link
                          href={`/publications/${pub.slug}`}
                          className="hover:text-[var(--sme-blue)] hover:underline"
                        >
                          {pub.title}
                        </Link>
                      </h3>
                      <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
                        {pub.excerpt}
                      </p>
                      <p className="text-xs font-medium text-[var(--ink-muted)]">
                        Ditulis oleh <span className="text-[var(--ink)]">{pub.author}</span>
                      </p>
                    </div>

                    {cover && (
                      <Link
                        href={`/publications/${pub.slug}`}
                        className="block w-full shrink-0 sm:w-48"
                        tabIndex={-1}
                        aria-hidden="true"
                      >
                        <EditorialMedia
                          asset={cover}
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

      {/* Section 3: Pathways to Profile, People & Partnerships (Editorial Split) */}
      <section
        aria-label="Jalur profil chapter dan kemitraan"
        className="mx-auto mt-12 max-w-6xl px-4 sm:mt-14 sm:px-6"
      >
        <div className="grid gap-6 border-t border-[var(--border-hairline)] pt-10 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7 space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Tentang Chapter &amp; Kepengurusan</span>
            </div>
            <h2 className="section-title text-[var(--ink)]">
              Ruang belajar mahasiswa di bidang pertambangan, metalurgi, dan
              eksplorasi
            </h2>
            <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
              SMENET UNTIRTA Student Chapter menghubungkan mahasiswa Fakultas
              Teknik Universitas Sultan Ageng Tirtayasa dengan jejaring ilmiah
              Society for Mining, Metallurgy &amp; Exploration (SME) melalui
              diskusi teknis, praktikum terbuka, dan regenerasi kepengurusan.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/about"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded border border-[var(--ink)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white transition-colors"
              >
                <span>Profil chapter</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/people"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)] transition-colors"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>Pengurus Periode 2026/2027</span>
              </Link>
            </div>
          </div>

          <div className="md:col-span-5 rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)] p-5 sm:p-6 space-y-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-green)]">
              Kemitraan &amp; Kolaborasi
            </p>
            <h2 className="font-editorial text-[1.65rem] font-normal leading-[1.15] text-[var(--ink)] sm:text-[1.85rem]">
              Undang atau berkolaborasi dengan SMENET UNTIRTA
            </h2>
            <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
              Terbuka untuk kuliah tamu bersama dosen dan praktisi, kunjungan
              lapangan, workshop teknis, serta kegiatan lintas student chapter.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <Link
                href="/partnerships"
                className="inline-flex min-h-[44px] items-center justify-between rounded bg-[var(--surface)] border border-[var(--border-strong)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
              >
                <span>Pelajari bentuk kolaborasi</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={OFFICIAL_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-between rounded border border-transparent px-4 py-2 text-sm font-semibold text-[var(--sme-blue)] hover:bg-[var(--sme-blue-soft)]"
              >
                <span>Hubungi via Instagram @smenet.untirtasc</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
