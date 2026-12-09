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
      <section className="border-b border-[#DDD9D0] bg-[#FAF9F6]">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-3xl space-y-1.5">
              <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6]">
                Society for Mining, Metallurgy &amp; Exploration · Sultan Ageng
                Tirtayasa University
              </p>
              <h1 className="font-editorial text-4xl font-normal leading-[1.08] tracking-tight text-[#1A232B] sm:text-5xl">
                SMENET UNTIRTA Student Chapter
              </h1>
              <p className="text-base leading-relaxed text-[#42505C]">
                Buletin kegiatan akademik, kajian pertambangan, metalurgi, dan
                eksplorasi mahasiswa Teknik UNTIRTA.
              </p>
            </div>
            <div className="shrink-0">
              <span
                aria-label="Waktu Indonesia Barat saat ini"
                className="inline-flex items-center gap-2 rounded border border-[#D6D1C7] bg-[#F3F1EB] px-3 py-1.5 text-xs font-medium text-[#2E3A44] tabular-nums"
              >
                <span
                  className="h-2 w-2 rounded-full bg-[#507B1B]"
                  aria-hidden="true"
                />
                <Clock className="h-3.5 w-3.5 text-[#006AA6]" aria-hidden="true" />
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
            className="mb-6 rounded border border-[#E0B4B4] bg-[#FDF2F2] p-4 text-sm text-[#7A2020]"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-64 rounded border border-[#DDD9D0] bg-[#F3F1EB] lg:col-span-7" />
            <div className="h-64 rounded border border-[#DDD9D0] bg-white lg:col-span-5" />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
            {/* Agenda Panel: order-1 on mobile (appears BEFORE large photo), order-2 on desktop (right side) */}
            <div className="order-1 lg:order-2 lg:col-span-5">
              <div className="rounded border border-[#DDD9D0] border-t-4 border-t-[#006AA6] bg-white p-5 sm:p-6">
                {selection?.kind === "upcoming" && featuredEvent ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        id="judul-agenda-utama"
                        className="font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6]"
                      >
                        Agenda Terdekat
                      </span>
                      <StatusBadge
                        {...getEventStatusLabel(featuredEvent, referenceNow)}
                      />
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#5C6975]">
                        {featuredEvent.category}
                        {featuredEvent.isDemoFixture ? " · Data contoh" : ""}
                      </p>
                      <h2 className="font-heading text-xl font-bold leading-snug text-[#1A232B] sm:text-2xl">
                        <Link
                          href={`/events/${featuredEvent.slug}`}
                          className="hover:text-[#006AA6] hover:underline"
                        >
                          {featuredEvent.title}
                        </Link>
                      </h2>
                    </div>

                    <dl className="space-y-2.5 border-y border-[#EAE6DD] py-3.5 text-sm text-[#2E3A44]">
                      <div className="flex items-start gap-2.5">
                        <Calendar
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#006AA6]"
                          aria-hidden="true"
                        />
                        <div>
                          <dt className="sr-only">Waktu pelaksanaan</dt>
                          <dd className="font-semibold text-[#1A232B]">
                            {formatDateTimeWib(featuredEvent.startAt)}
                          </dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#006AA6]"
                          aria-hidden="true"
                        />
                        <div>
                          <dt className="sr-only">Lokasi atau format</dt>
                          <dd>{featuredEvent.location}</dd>
                        </div>
                      </div>
                      {featuredEvent.registrationDeadline && (
                        <div className="flex items-start gap-2.5 text-xs text-[#5C6975]">
                          <Clock
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#507B1B]"
                            aria-hidden="true"
                          />
                          <div>
                            <dt className="inline font-semibold text-[#42505C]">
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
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded bg-[#006AA6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005282] transition-colors"
                      >
                        <span>Lihat kegiatan</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/events"
                        className="inline-flex min-h-[44px] items-center justify-center rounded border border-[#C8C3B8] bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6] transition-colors"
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
                        className="font-heading text-xs font-bold uppercase tracking-wider text-[#5C6975]"
                      >
                        Belum Ada Agenda Mendatang
                      </span>
                      <StatusBadge label="Arsip terbaru" tone="past" />
                    </div>

                    <p className="text-sm leading-relaxed text-[#42505C]">
                      Seluruh agenda terjadwal telah selesai dilaksanakan. Anda
                      dapat membaca ringkasan kegiatan terakhir di bawah ini.
                    </p>

                    <div className="space-y-1.5 border-y border-[#EAE6DD] py-3.5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#5C6975]">
                        {featuredEvent.category} · {formatDateWib(featuredEvent.startAt)}
                      </p>
                      <h2 className="font-heading text-xl font-bold leading-snug text-[#1A232B]">
                        <Link
                          href={`/events/${featuredEvent.slug}`}
                          className="hover:text-[#006AA6] hover:underline"
                        >
                          {featuredEvent.title}
                        </Link>
                      </h2>
                      <p className="text-sm text-[#42505C]">{featuredEvent.location}</p>
                    </div>

                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                      <Link
                        href={`/events/${featuredEvent.slug}`}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded bg-[#006AA6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005282] transition-colors"
                      >
                        <span>Lihat dokumentasi</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/events"
                        className="inline-flex min-h-[44px] items-center justify-center rounded border border-[#C8C3B8] bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
                      >
                        Buka arsip kegiatan
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <span
                      id="judul-agenda-utama"
                      className="font-heading text-xs font-bold uppercase tracking-wider text-[#5C6975]"
                    >
                      Agenda Chapter
                    </span>
                    <h2 className="font-heading text-xl font-bold text-[#1A232B]">
                      Belum ada kegiatan terbit saat ini
                    </h2>
                    <p className="text-sm leading-relaxed text-[#42505C]">
                      Pembaruan jadwal kuliah tamu, workshop, atau OPREC akan
                      ditampilkan segera setelah diterbitkan oleh pengurus.
                    </p>
                    <Link
                      href="/events"
                      className="inline-flex min-h-[44px] items-center justify-center rounded border border-[#006AA6] px-4 py-2 text-sm font-semibold text-[#006AA6] hover:bg-[#EAF4FA]"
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
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-[#1A232B] pb-3">
          <div>
            <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#507B1B]">
              Buletin &amp; Catatan Keilmuan
            </p>
            <h2
              id="judul-publikasi-terbaru"
              className="font-heading text-2xl font-bold text-[#1A232B]"
            >
              Publikasi Terbaru
            </h2>
          </div>
          <Link
            href="/publications"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#006AA6] hover:underline"
          >
            <span>Semua publikasi</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="divide-y divide-[#DDD9D0] py-4">
            <div className="h-28 bg-[#F3F1EB] my-3 rounded" />
            <div className="h-28 bg-[#F3F1EB] my-3 rounded" />
          </div>
        ) : latestPublications.length === 0 ? (
          <p className="py-8 text-sm text-[#5C6975]">
            Belum ada publikasi yang diterbitkan.
          </p>
        ) : (
          <ul className="divide-y divide-[#DDD9D0]">
            {latestPublications.map((pub) => {
              const cover =
                pub.coverMediaId && data
                  ? data.mediaMap.get(pub.coverMediaId) ?? null
                  : null;
              return (
                <li key={pub.id} className="py-6">
                  <article className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#5C6975]">
                        <span className="uppercase tracking-wide text-[#006AA6]">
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
                      <h3 className="font-editorial text-2xl font-normal leading-snug text-[#1A232B] sm:text-[1.65rem]">
                        <Link
                          href={`/publications/${pub.slug}`}
                          className="hover:text-[#006AA6] hover:underline"
                        >
                          {pub.title}
                        </Link>
                      </h3>
                      <p className="text-sm leading-relaxed text-[#42505C] sm:text-base">
                        {pub.excerpt}
                      </p>
                      <p className="text-xs font-medium text-[#5C6975]">
                        Ditulis oleh <span className="text-[#1A232B]">{pub.author}</span>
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
        <div className="grid gap-6 border-t border-[#DDD9D0] pt-10 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#006AA6]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Tentang Chapter &amp; Kepengurusan</span>
            </div>
            <h2 className="font-heading text-2xl font-bold text-[#1A232B]">
              Ruang belajar mahasiswa di bidang pertambangan, metalurgi, dan
              eksplorasi
            </h2>
            <p className="text-sm leading-relaxed text-[#42505C] sm:text-base">
              SMENET UNTIRTA Student Chapter menghubungkan mahasiswa Fakultas
              Teknik Universitas Sultan Ageng Tirtayasa dengan jejaring ilmiah
              Society for Mining, Metallurgy &amp; Exploration (SME) melalui
              diskusi teknis, praktikum terbuka, dan regenerasi kepengurusan.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/about"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded border border-[#1A232B] px-4 py-2 text-sm font-semibold text-[#1A232B] hover:bg-[#1A232B] hover:text-white transition-colors"
              >
                <span>Profil chapter</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/people"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded border border-[#C8C3B8] bg-white px-4 py-2 text-sm font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6] transition-colors"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>Pengurus Periode 2026/2027</span>
              </Link>
            </div>
          </div>

          <div className="md:col-span-5 rounded border border-[#DDD9D0] bg-[#F3F1EB] p-5 sm:p-6 space-y-3">
            <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#507B1B]">
              Kemitraan &amp; Kolaborasi
            </p>
            <h2 className="font-heading text-xl font-bold text-[#1A232B]">
              Undang atau berkolaborasi dengan SMENET UNTIRTA
            </h2>
            <p className="text-sm leading-relaxed text-[#42505C]">
              Terbuka untuk kuliah tamu bersama dosen dan praktisi, kunjungan
              lapangan, workshop teknis, serta kegiatan lintas student chapter.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <Link
                href="/partnerships"
                className="inline-flex min-h-[44px] items-center justify-between rounded bg-white border border-[#C8C3B8] px-4 py-2.5 text-sm font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
              >
                <span>Pelajari bentuk kolaborasi</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={OFFICIAL_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-between rounded border border-transparent px-4 py-2 text-sm font-semibold text-[#006AA6] hover:bg-[#EAF4FA]"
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
