"use client";

import { ArrowRight, FilterX } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { EditorialMedia } from "@/components/EditorialMedia";
import { PublicShell } from "@/components/PublicShell";
import { getMediaMap } from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import { listPublishedPublications } from "@/features/publications/service";
import {
  PUBLICATION_CATEGORIES,
  type Publication,
  type PublicationCategory,
} from "@/features/publications/types";
import { formatDateWib } from "@/lib/demo-clock";
import { useSmenetQuery } from "@/lib/use-smenet-data";

type PubCategoryFilter = "Semua" | PublicationCategory;

interface PublicationsPayload {
  publications: Publication[];
  mediaMap: Map<string, MediaAsset>;
}

export default function PublicationsPage() {
  const [selectedCategory, setSelectedCategory] =
    useState<PubCategoryFilter>("Semua");

  const fetcher = useCallback(async (): Promise<PublicationsPayload> => {
    const [publications, mediaMap] = await Promise.all([
      listPublishedPublications(),
      getMediaMap(),
    ]);
    return { publications, mediaMap };
  }, []);

  const { data, loading, error } = useSmenetQuery(fetcher);

  const filtered =
    data?.publications.filter((item) =>
      selectedCategory === "Semua" ? true : item.category === selectedCategory,
    ) ?? [];

  return (
    <PublicShell>
      <section className="border-b border-[#DDD9D0] bg-[#FAF9F6]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#507B1B]">
            Buletin &amp; Daftar Bacaan
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold text-[#1A232B] sm:text-4xl">
            Publikasi SMENET UNTIRTA
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#42505C]">
            Catatan praktikum, liputan kunjungan lapangan, dan kajian keilmuan
            pertambangan serta metalurgi dari mahasiswa dan tim redaksi chapter.
          </p>

          <div
            role="group"
            aria-label="Filter kategori publikasi"
            className="mt-5 flex flex-wrap gap-2"
          >
            {(["Semua", ...PUBLICATION_CATEGORIES] as PubCategoryFilter[]).map(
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

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {error && (
          <div
            role="alert"
            className="mb-6 rounded border border-[#E0B4B4] bg-[#FDF2F2] p-4 text-sm text-[#7A2020]"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            <div className="h-32 rounded bg-[#F3F1EB]" />
            <div className="h-32 rounded bg-[#F3F1EB]" />
          </div>
        ) : filtered.length === 0 ? (
          <section className="rounded border border-[#DDD9D0] bg-white p-8 text-center space-y-3">
            <FilterX
              className="mx-auto h-7 w-7 text-[#5C6975]"
              aria-hidden="true"
            />
            <h2 className="font-heading text-xl font-bold text-[#1A232B]">
              Belum ada publikasi pada kategori {selectedCategory}
            </h2>
            <p className="mx-auto max-w-md text-sm text-[#42505C]">
              Coba hapus filter kategori untuk melihat seluruh daftar bacaan
              terbit.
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
          <ul className="divide-y divide-[#DDD9D0] border-b border-[#DDD9D0]">
            {filtered.map((pub) => {
              const cover =
                pub.coverMediaId && data
                  ? data.mediaMap.get(pub.coverMediaId) ?? null
                  : null;
              return (
                <li key={pub.id} className="py-7 first:pt-2">
                  <article className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                    <div className="flex-1 min-w-0 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#5C6975]">
                        <span className="font-heading uppercase tracking-wider text-[#006AA6]">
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

                      <h2 className="font-editorial text-2xl font-normal leading-snug text-[#1A232B] sm:text-[1.75rem]">
                        <Link
                          href={`/publications/${pub.slug}`}
                          className="hover:text-[#006AA6] hover:underline"
                        >
                          {pub.title}
                        </Link>
                      </h2>

                      <p className="text-sm leading-relaxed text-[#42505C] sm:text-base">
                        {pub.excerpt}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <p className="text-xs font-medium text-[#5C6975]">
                          Penulis:{" "}
                          <span className="text-[#1A232B]">{pub.author}</span>
                        </p>
                        <Link
                          href={`/publications/${pub.slug}`}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-[#006AA6] hover:underline"
                        >
                          <span>Baca tulisan</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>

                    {cover && (
                      <Link
                        href={`/publications/${pub.slug}`}
                        tabIndex={-1}
                        aria-hidden="true"
                        className="block w-full shrink-0 sm:w-52"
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
      </div>
    </PublicShell>
  );
}
