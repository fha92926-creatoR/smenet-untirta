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
            Pratinjau tampilan baca artikel. Artikel berstatus draf tidak tampil
            pada daftar publik maupun URL{" "}
            <code className="font-mono">/publications/{publication.slug}</code>{" "}
            sebelum diterbitkan.
          </p>
        </div>
      )}

      <header className="space-y-4 border-b border-[#DDD9D0] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="font-heading uppercase tracking-wider text-[#006AA6]">
            {publication.category}
          </span>
          {publication.status === "draft" && (
            <StatusBadge label="Draf" tone="draft" />
          )}
          {publication.isDemoFixture && (
            <span className="rounded border border-[#D6D1C7] bg-[#F3F1EB] px-2 py-0.5 text-[#5C6975]">
              Data contoh demo
            </span>
          )}
        </div>

        <h1 className="font-editorial text-3xl font-normal leading-[1.12] tracking-tight text-[#1A232B] sm:text-5xl">
          {publication.title || "(Judul belum diisi)"}
        </h1>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#5C6975]">
          <span>
            Penulis:{" "}
            <strong className="font-semibold text-[#1A232B]">
              {publication.author || "Belum diisi"}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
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

      <div className="mt-8 space-y-5 text-base leading-7 text-[#25303A] sm:text-[1.0625rem] sm:leading-8">
        {paragraphs.length > 0 ? (
          paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
        ) : (
          <p className="italic text-[#5C6975]">Isi publikasi belum ditulis.</p>
        )}
      </div>

      {publication.references.length > 0 && (
        <section
          aria-labelledby="daftar-referensi"
          className="mt-10 rounded border border-[#DDD9D0] bg-[#F3F1EB] p-5"
        >
          <div className="flex items-center gap-2">
            <BookMarked className="h-4 w-4 text-[#006AA6]" aria-hidden="true" />
            <h2
              id="daftar-referensi"
              className="font-heading text-sm font-bold uppercase tracking-wider text-[#1A232B]"
            >
              Referensi &amp; Bacaan Terkait
            </h2>
          </div>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[#42505C]">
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
