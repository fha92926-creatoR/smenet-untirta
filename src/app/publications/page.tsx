"use client";

import { ArrowRight, FilterX, Search } from "lucide-react";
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
  const [searchQuery, setSearchQuery] = useState("");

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

  const searched = filtered.filter((pub) =>
    searchQuery === "" ||
    pub.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    pub.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
    pub.author.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <PublicShell>
      <section className="border-b border-[var(--border-hairline)] bg-[var(--paper-muted)]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-green)]">
            Buletin &amp; Daftar Bacaan
          </p>
          <h1 className="mt-1.5 page-title text-[var(--ink)]">
            Publikasi SMENET UNTIRTA
          </h1>
          <p className="mt-2.5 max-w-2xl text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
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
            <label htmlFor="search-publications" className="sr-only">
              Cari publikasi
            </label>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--ink-muted)]" aria-hidden="true" />
            <input
              id="search-publications"
              type="search"
              placeholder="Cari judul, kutipan, atau penulis publikasi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded border border-[var(--border-strong)] bg-[var(--surface)] pl-10 pr-4 py-2.5 text-sm text-[var(--ink)] placeholder-[var(--ink-muted)] focus:border-[var(--sme-blue)] focus:outline-none focus:ring-1 focus:ring-[var(--sme-blue)]"
              aria-label="Cari publikasi"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {error && (
          <div
            role="alert"
            className="mb-6 rounded border border-[var(--sme-green-border)] bg-[var(--sme-green-soft)] p-4 text-sm text-[var(--sme-green)]"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            <div className="h-32 rounded bg-[var(--paper-muted)]" />
            <div className="h-32 rounded bg-[var(--paper-muted)]" />
          </div>
        ) : searched.length === 0 ? (
          <section className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-8 text-center space-y-3">
            <FilterX
              className="mx-auto h-7 w-7 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <h2 className="font-heading text-xl font-bold text-[var(--ink)]">
              Belum ada publikasi pada kategori {selectedCategory}
            </h2>
            <p className="mx-auto max-w-md text-sm text-[var(--ink-secondary)]">
              Coba hapus filter kategori untuk melihat seluruh daftar bacaan
              terbit.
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
          <ul className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
            {searched.map((pub) => {
              const cover =
                pub.coverMediaId && data
                  ? data.mediaMap.get(pub.coverMediaId) ?? null
                  : null;
              return (
                <li key={pub.id} className="py-7 first:pt-2">
                  <article className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                    <div className="flex-1 min-w-0 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[var(--ink-muted)]">
                        <span className="font-heading uppercase tracking-wider text-[var(--sme-blue)]">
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

                      <h2 className="font-editorial text-2xl font-normal leading-[1.18] text-[var(--ink)] sm:text-[1.95rem]">
                        <Link
                          href={`/publications/${pub.slug}`}
                          className="hover:text-[var(--sme-blue)] hover:underline"
                        >
                          {pub.title}
                        </Link>
                      </h2>

                      <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
                        {pub.excerpt}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <p className="text-xs font-medium text-[var(--ink-muted)]">
                          Penulis:{" "}
                          <span className="text-[var(--ink)]">{pub.author}</span>
                        </p>
                        <Link
                          href={`/publications/${pub.slug}`}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--sme-blue)] hover:underline"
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