"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback } from "react";
import { EventDetailView } from "@/components/EventDetailView";
import { PublicShell } from "@/components/PublicShell";
import { getPublishedEventBySlug } from "@/features/events/service";
import type { Event } from "@/features/events/types";
import { getMediaAssetById } from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import { useSmenetQuery } from "@/lib/use-smenet-data";

interface EventDetailPayload {
  event: Event | null;
  poster: MediaAsset | null;
}

export default function EventDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;

  const fetcher = useCallback(async (): Promise<EventDetailPayload> => {
    if (!slug) return { event: null, poster: null };
    const event = await getPublishedEventBySlug(slug);
    if (!event) return { event: null, poster: null };
    const poster = await getMediaAssetById(event.posterMediaId);
    return { event, poster };
  }, [slug]);

  const { data, loading, error } = useSmenetQuery(fetcher);

  return (
    <PublicShell>
      {error && (
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <div
            role="alert"
            className="rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4 text-sm text-[var(--danger-text)]"
          >
            {error}
          </div>
        </div>
      )}

      {loading ? (
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-4">
          <div className="h-8 w-2/3 rounded bg-[var(--paper-muted)]" />
          <div className="h-64 rounded bg-[var(--paper-muted)]" />
        </div>
      ) : !data?.event ? (
        <section
          aria-labelledby="tidak-ditemukan"
          className="mx-auto max-w-2xl px-4 py-16 sm:px-6 text-center space-y-4"
        >
          <p className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
            404 · Halaman Tidak Tersedia
          </p>
          <h1
            id="tidak-ditemukan"
            className="font-heading text-3xl font-bold text-[var(--ink)]"
          >
            Kegiatan tidak ditemukan
          </h1>
          <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
            Tautan kegiatan yang Anda buka tidak tersedia, telah dihapus, atau
            masih berstatus draf di portal pengurus.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/events"
              className="inline-flex min-h-[44px] items-center justify-center rounded bg-[var(--sme-blue)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
            >
              Lihat semua kegiatan
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded border border-[var(--border-strong)] bg-white px-5 py-2.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
            >
              Kembali ke beranda
            </Link>
          </div>
        </section>
      ) : (
        <EventDetailView event={data.event} poster={data.poster} />
      )}
    </PublicShell>
  );
}
