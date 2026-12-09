"use client";

import { ArrowUpRight, Eye, Pencil, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { PublicationDetailView } from "@/components/PublicationDetailView";
import { StatusBadge } from "@/components/StatusBadge";
import { canPublishOrDelete, type AuthSession } from "@/features/auth/types";
import { getMediaMap } from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import {
  deletePublication,
  listAllPublications,
} from "@/features/publications/service";
import type { Publication } from "@/features/publications/types";
import { formatDateWib } from "@/lib/demo-clock";
import { useSmenetQuery } from "@/lib/use-smenet-data";

type StatusFilter = "all" | "draft" | "published";

interface AdminPubsPayload {
  publications: Publication[];
  mediaMap: Map<string, MediaAsset>;
}

export default function AdminPublicationsPage() {
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [previewPub, setPreviewPub] = useState<Publication | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const fetcher = useCallback(async (): Promise<AdminPubsPayload> => {
    const [publications, mediaMap] = await Promise.all([
      listAllPublications(),
      getMediaMap(),
    ]);
    return { publications, mediaMap };
  }, []);

  const { data, loading, error, reload } = useSmenetQuery(fetcher);

  const publications = (data?.publications ?? []).filter((item) => {
    if (filter === "draft") return item.status === "draft";
    if (filter === "published") return item.status === "published";
    return true;
  });

  const handleDelete = async (pub: Publication) => {
    try {
      await deletePublication(pub.id);
      if (previewPub?.id === pub.id) setPreviewPub(null);
      setConfirmDeleteId(null);
      setActionMessage(`Publikasi "${pub.title}" telah dihapus.`);
      await reload();
    } catch (err) {
      setActionMessage(
        err instanceof Error ? err.message : "Gagal menghapus publikasi.",
      );
    }
  };

  return (
    <AdminShell
      title="Kelola Publikasi"
      subtitle="Susun catatan praktikum, liputan kegiatan, dan kajian teknis untuk daftar bacaan SMENET."
      actions={
        <Link
          href="/admin/publications/new"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded bg-[#006AA6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005282]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Buat publikasi</span>
        </Link>
      }
    >
      {(session: AuthSession) => (
      <div className="space-y-6">
        {error && (
          <div
            role="alert"
            className="rounded border border-[#E0B4B4] bg-[#FDF2F2] p-4 text-sm text-[#7A2020]"
          >
            {error}
          </div>
        )}

        {actionMessage && (
          <div
            role="status"
            className="rounded border border-[#BCDCEE] bg-[#EAF4FA] p-3.5 text-sm text-[#005282]"
          >
            {actionMessage}
          </div>
        )}

        <div
          role="group"
          aria-label="Filter status publikasi"
          className="flex flex-wrap gap-2"
        >
          {(
            [
              {
                value: "all",
                label: `Semua (${data?.publications.length ?? 0})`,
              },
              {
                value: "published",
                label: `Terbit (${data?.publications.filter((p) => p.status === "published").length ?? 0})`,
              },
              {
                value: "draft",
                label: `Draf (${data?.publications.filter((p) => p.status === "draft").length ?? 0})`,
              },
            ] as const
          ).map((item) => {
            const active = filter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={active}
                className={`min-h-[38px] rounded border px-3.5 py-1.5 text-xs font-semibold ${
                  active
                    ? "border-[#006AA6] bg-[#006AA6] text-white"
                    : "border-[#C8C3B8] bg-white text-[#1A232B] hover:border-[#006AA6]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {previewPub && (
          <section
            aria-label="Panel pratinjau publikasi"
            className="rounded border-2 border-[#006AA6] bg-[#FAF9F6]"
          >
            <div className="flex items-center justify-between border-b border-[#BCDCEE] bg-[#EAF4FA] px-4 py-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#005282]">
                Pratinjau: {previewPub.title}
              </p>
              <button
                type="button"
                onClick={() => setPreviewPub(null)}
                className="inline-flex items-center gap-1 rounded border border-[#BCDCEE] bg-white px-2.5 py-1 text-xs font-semibold text-[#005282]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tutup</span>
              </button>
            </div>
            <PublicationDetailView
              publication={previewPub}
              cover={
                previewPub.coverMediaId && data
                  ? data.mediaMap.get(previewPub.coverMediaId) ?? null
                  : null
              }
              isPreview
            />
          </section>
        )}

        {loading ? (
          <div className="space-y-3">
            <div className="h-20 rounded bg-[#F3F1EB]" />
            <div className="h-20 rounded bg-[#F3F1EB]" />
          </div>
        ) : publications.length === 0 ? (
          <div className="rounded border border-[#DDD9D0] bg-white p-8 text-center space-y-2">
            <p className="font-heading text-lg font-bold text-[#1A232B]">
              Belum ada publikasi pada filter ini
            </p>
            <p className="text-sm text-[#5C6975]">
              Buat artikel baru atau ubah filter di atas.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#DDD9D0] rounded border border-[#DDD9D0] bg-white">
            {publications.map((pub) => (
              <li
                key={pub.id}
                className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      label={pub.status === "published" ? "Terbit" : "Draf"}
                      tone={pub.status === "published" ? "open" : "draft"}
                    />
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#006AA6]">
                      {pub.category}
                    </span>
                    {pub.isDemoFixture && (
                      <span className="text-xs text-[#5C6975]">
                        · Fixture demo
                      </span>
                    )}
                  </div>
                  <h2 className="font-heading text-lg font-bold text-[#1A232B]">
                    <Link
                      href={`/admin/publications/${pub.id}`}
                      className="hover:text-[#006AA6] hover:underline"
                    >
                      {pub.title}
                    </Link>
                  </h2>
                  <p className="text-xs text-[#42505C]">
                    Penulis: {pub.author || "Belum diisi"} ·{" "}
                    {pub.publishedAt
                      ? `Terbit ${formatDateWib(pub.publishedAt)}`
                      : "Belum diterbitkan"}
                  </p>
                  <p className="text-xs text-[#5C6975] break-all">
                    Slug:{" "}
                    <code className="font-mono text-[#1A232B]">
                      /publications/{pub.slug}
                    </code>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={`/admin/publications/${pub.id}`}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#C8C3B8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sunting</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setPreviewPub(pub)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#C8C3B8] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pratinjau</span>
                  </button>

                  {pub.status === "published" && (
                    <Link
                      href={`/publications/${pub.slug}`}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded bg-[#006AA6] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#005282]"
                    >
                      <span>Lihat publik</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}

                  {canPublishOrDelete(session.role) &&
                    (confirmDeleteId === pub.id ? (
                      <div className="inline-flex items-center gap-1.5 rounded border border-[#E0B4B4] bg-[#FDF2F2] px-2 py-1">
                        <button
                          type="button"
                          onClick={() => void handleDelete(pub)}
                          className="text-xs font-bold text-[#7A2020] hover:underline px-1"
                        >
                          Ya, hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-xs font-medium text-[#42505C] hover:underline px-1"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(pub.id)}
                        aria-label={`Hapus publikasi ${pub.title}`}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#E0B4B4] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#7A2020] hover:bg-[#FDF2F2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      )}
    </AdminShell>
  );
}
