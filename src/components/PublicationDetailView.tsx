"use client";

import { ArrowLeft, BookMarked } from "lucide-react";
import Link from "next/link";
import { EditorialMedia } from "@/components/EditorialMedia";
import { StatusBadge } from "@/components/StatusBadge";
import type { MediaAsset } from "@/features/media/types";
import type { Publication } from "@/features/publications/types";
import { formatDateWib } from "@/lib/demo-clock";

interface PublicationDetailViewProps {
  publication: Publication;
  cover?: MediaAsset | null;
  isPreview?: boolean;
  backHref?: string;
  backLabel?: string;
}

export function PublicationDetailView({
  publication,
  cover,
  isPreview = false,
  backHref = "/publications",
  backLabel = "Kembali ke daftar publikasi",
}: PublicationDetailViewProps) {
  const paragraphs = publication.content
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      {!isPreview && (
        <div className="mb-6">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sme-blue)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>
        </div>
      )}

      {isPreview && (
        <div className="mb-6 rounded border border-[var(--sme-blue-border)] bg-[var(--sme-blue-soft)] px-4 py-3 text-sm text-[var(--sme-blue-dark)]">
          <p className="font-semibold">Mode Pratinjau Admin</p>
          <p className="mt-0.5 text-xs">
            Pratinjau tampilan baca artikel. Artikel berstatus draf tidak tampil
            pada daftar publik maupun URL{" "}
            <code className="font-mono">/publications/{publication.slug}</code>{" "}
            sebelum diterbitkan.
          </p>
        </div>
      )}

      <header className="space-y-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="uppercase tracking-wider text-[var(--sme-blue)]">
            {publication.category}
          </span>
          {publication.status === "draft" && (
            <StatusBadge label="Draf" tone="draft" />
          )}
          {publication.isDemoFixture && (
            <span className="rounded border border-[var(--border-strong)] bg-[var(--paper-muted)] px-2 py-0.5 text-[var(--ink-muted)]">
              Data contoh demo
            </span>
          )}
        </div>

        <h1 className="page-title text-[var(--ink)]">
          {publication.title || "(Judul belum diisi)"}
        </h1>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--ink-muted)]">
          <span>
            Penulis:{" "}
            <strong className="font-semibold text-[var(--ink)]">
              {publication.author || "Belum diisi"}
            </strong>
          </span>
          <span aria-hidden="true">Â·</span>
          <time dateTime={publication.publishedAt ?? undefined}>
            {publication.publishedAt
              ? `Terbit ${formatDateWib(publication.publishedAt)}`
              : "Belum diterbitkan"}
          </time>
        </div>
      </header>

      {cover && (
        <div className="mt-6">
          <EditorialMedia asset={cover} aspectClass="aspect-[16/9]" priority />
        </div>
      )}

      <div className="mt-8 space-y-5 text-base font-normal leading-[1.65] text-[var(--ink)] sm:text-[1.0625rem]">
        {paragraphs.length > 0 ? (
          paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
        ) : (
          <p className="italic text-[var(--ink-muted)]">Isi publikasi belum ditulis.</p>
        )}
      </div>

      {publication.references.length > 0 && (
        <section
          aria-labelledby="daftar-referensi"
          className="mt-10 rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)] p-5"
        >
          <div className="flex items-center gap-2">
            <BookMarked className="h-4 w-4 text-[var(--sme-blue)]" aria-hidden="true" />
            <h2
              id="daftar-referensi"
              className="text-xs font-semibold uppercase tracking-wider text-[var(--ink)]"
            >
              Referensi &amp; Bacaan Terkait
            </h2>
          </div>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {publication.references.map((ref, idx) => (
              <li key={idx} className="break-words">
                {ref}
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  );
}
