"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback } from "react";
import { AdminShell } from "@/components/AdminShell";
import { PublicationEditorForm } from "@/components/PublicationEditorForm";
import { canPublishOrDelete } from "@/features/auth/types";
import { getPublicationById } from "@/features/publications/service";
import type { Publication } from "@/features/publications/types";
import { useSmenetQuery } from "@/lib/use-smenet-data";

export default function AdminEditPublicationPage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const fetcher = useCallback(async (): Promise<Publication | null> => {
    if (!id) return null;
    return getPublicationById(id);
  }, [id]);

  const { data: publication, loading, error } = useSmenetQuery(fetcher);

  return (
    <AdminShell
      title="Sunting Publikasi"
      subtitle={
        publication
          ? `Perbarui naskah, penulis, gambar, atau referensi untuk "${publication.title}".`
          : "Memuat data publikasi dari penyimpanan lokal."
      }
    >
      {(session) => (
        <>
          {error && (
            <div
              role="alert"
              className="rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4 text-sm text-[var(--danger-text)]"
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="h-64 rounded border border-[var(--border-hairline)] bg-white p-6 text-sm text-[var(--ink-muted)]">
              Memuat editor publikasi...
            </div>
          ) : !publication ? (
            <div className="rounded border border-[var(--border-hairline)] bg-white p-8 text-center space-y-3">
              <p className="font-heading text-lg font-bold text-[var(--ink)]">
                Publikasi tidak ditemukan
              </p>
              <p className="text-sm text-[var(--ink-muted)]">
                Artikel mungkin telah dihapus dari penyimpanan lokal.
              </p>
              <Link
                href="/admin/publications"
                className="inline-flex min-h-[40px] items-center rounded bg-[var(--sme-blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
              >
                Kembali ke daftar publikasi
              </Link>
            </div>
          ) : (
            <PublicationEditorForm
              key={publication.id}
              initialPublication={publication}
              canPublish={canPublishOrDelete(session.role)}
            />
          )}
        </>
      )}
    </AdminShell>
  );
}
