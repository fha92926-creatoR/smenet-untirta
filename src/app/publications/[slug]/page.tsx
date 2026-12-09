"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback } from "react";
import { PublicationDetailView } from "@/components/PublicationDetailView";
import { PublicShell } from "@/components/PublicShell";
import { getMediaAssetById } from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import { getPublishedPublicationBySlug } from "@/features/publications/service";
import type { Publication } from "@/features/publications/types";
import { useSmenetQuery } from "@/lib/use-smenet-data";

interface PubDetailPayload {
  publication: Publication | null;
  cover: MediaAsset | null;
}

export default function PublicationDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;

  const fetcher = useCallback(async (): Promise<PubDetailPayload> => {
    if (!slug) return { publication: null, cover: null };
    const publication = await getPublishedPublicationBySlug(slug);
    if (!publication) return { publication: null, cover: null };
    const cover = await getMediaAssetById(publication.coverMediaId);
    return { publication, cover };
  }, [slug]);

  const { data, loading, error } = useSmenetQuery(fetcher);

  return (
    <PublicShell>
      {error && (
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
          <div
            role="alert"
            className="rounded border border-[#E0B4B4] bg-[#FDF2F2] p-4 text-sm text-[#7A2020]"
          >
            {error}
          </div>
        </div>
      )}

      {loading ? (
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-4">
          <div className="h-8 w-3/4 rounded bg-[#F3F1EB]" />
          <div className="h-56 rounded bg-[#F3F1EB]" />
        </div>
      ) : !data?.publication ? (
        <section
          aria-labelledby="publikasi-tidak-ditemukan"
          className="mx-auto max-w-2xl px-4 py-16 sm:px-6 text-center space-y-4"
        >
          <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#5C6975]">
            404 · Halaman Tidak Tersedia
          </p>
          <h1
            id="publikasi-tidak-ditemukan"
            className="font-heading text-3xl font-bold text-[#1A232B]"
          >
            Publikasi tidak ditemukan
          </h1>
          <p className="text-base leading-relaxed text-[#42505C]">
            Artikel yang Anda cari belum diterbitkan, telah dihapus, atau alamat
            tautannya tidak sesuai.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/publications"
              className="inline-flex min-h-[44px] items-center justify-center rounded bg-[#006AA6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005282]"
            >
              Lihat semua publikasi
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded border border-[#C8C3B8] bg-white px-5 py-2.5 text-sm font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
            >
              Kembali ke beranda
            </Link>
          </div>
        </section>
      ) : (
        <PublicationDetailView
          publication={data.publication}
          cover={data.cover}
        />
      )}
    </PublicShell>
  );
}
