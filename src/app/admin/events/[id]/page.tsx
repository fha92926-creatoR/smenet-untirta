"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback } from "react";
import { AdminShell } from "@/components/AdminShell";
import { EventEditorForm } from "@/components/EventEditorForm";
import { canPublishOrDelete } from "@/features/auth/types";
import { getEventById } from "@/features/events/service";
import type { Event } from "@/features/events/types";
import { useSmenetQuery } from "@/lib/use-smenet-data";

export default function AdminEditEventPage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const fetcher = useCallback(async (): Promise<Event | null> => {
    if (!id) return null;
    return getEventById(id);
  }, [id]);

  const { data: event, loading, error } = useSmenetQuery(fetcher);

  return (
    <AdminShell
      title="Sunting Kegiatan"
      subtitle={
        event
          ? `Perbarui detail, jadwal WIB, poster, atau status terbit untuk "${event.title}".`
          : "Memuat data kegiatan dari penyimpanan lokal."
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
              Memuat formulir kegiatan...
            </div>
          ) : !event ? (
            <div className="rounded border border-[var(--border-hairline)] bg-white p-8 text-center space-y-3">
              <p className="font-heading text-lg font-bold text-[var(--ink)]">
                Kegiatan tidak ditemukan
              </p>
              <p className="text-sm text-[var(--ink-muted)]">
                Data kegiatan mungkin sudah dihapus dari penyimpanan lokal.
              </p>
              <Link
                href="/admin/events"
                className="inline-flex min-h-[40px] items-center rounded bg-[var(--sme-blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
              >
                Kembali ke daftar kegiatan
              </Link>
            </div>
          ) : (
            <EventEditorForm
              key={event.id}
              initialEvent={event}
              canPublish={canPublishOrDelete(session.role)}
            />
          )}
        </>
      )}
    </AdminShell>
  );
}
