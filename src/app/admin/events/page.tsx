"use client";

import {
  ArrowUpRight,
  Eye,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { EventDetailView } from "@/components/EventDetailView";
import { StatusBadge } from "@/components/StatusBadge";
import { canPublishOrDelete, type AuthSession } from "@/features/auth/types";
import { getEventStatusLabel } from "@/features/events/rules";
import { deleteEvent, listAllEvents } from "@/features/events/service";
import type { Event } from "@/features/events/types";
import { getMediaMap } from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import { formatCompactDateTimeWib } from "@/lib/demo-clock";
import { useLiveWibClock } from "@/lib/use-live-wib-clock";
import { useSmenetQuery } from "@/lib/use-smenet-data";

type StatusFilter = "all" | "draft" | "published";

interface AdminEventsPayload {
  events: Event[];
  mediaMap: Map<string, MediaAsset>;
}

export default function AdminEventsPage() {
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [previewEvent, setPreviewEvent] = useState<Event | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const fetcher = useCallback(async (): Promise<AdminEventsPayload> => {
    const [events, mediaMap] = await Promise.all([
      listAllEvents(),
      getMediaMap(),
    ]);
    return { events, mediaMap };
  }, []);

  const { data, loading, error, reload } = useSmenetQuery(fetcher);
  const clock = useLiveWibClock();
  const referenceNow = clock.now ?? undefined;

  const events = (data?.events ?? []).filter((evt) => {
    if (filter === "draft") return evt.status === "draft";
    if (filter === "published") return evt.status === "published";
    return true;
  });

  const handleDelete = async (event: Event) => {
    try {
      await deleteEvent(event.id);
      if (previewEvent?.id === event.id) setPreviewEvent(null);
      setConfirmDeleteId(null);
      setActionMessage(`Kegiatan "${event.title}" telah dihapus dari penyimpanan lokal.`);
      await reload();
    } catch (err) {
      setActionMessage(
        err instanceof Error ? err.message : "Gagal menghapus kegiatan.",
      );
    }
  };

  return (
    <AdminShell
      title="Kelola Kegiatan"
      subtitle="Buat draf, tinjau, terbitkan, atau perbarui agenda dan arsip SMENET UNTIRTA."
      actions={
        <Link
          href="/admin/events/new"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded bg-[var(--sme-blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Buat kegiatan</span>
        </Link>
      }
    >
      {(session: AuthSession) => (
      <div className="space-y-6">
        {error && (
          <div
            role="alert"
            className="rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4 text-sm text-[var(--danger-text)]"
          >
            {error}
          </div>
        )}

        {actionMessage && (
          <div
            role="status"
            className="rounded border border-[var(--sme-blue-border)] bg-[var(--sme-blue-soft)] p-3.5 text-sm text-[var(--sme-blue-dark)]"
          >
            {actionMessage}
          </div>
        )}

        {/* Filter Tabs */}
        <div
          role="group"
          aria-label="Filter status kegiatan"
          className="flex flex-wrap gap-2"
        >
          {(
            [
              { value: "all", label: `Semua (${data?.events.length ?? 0})` },
              {
                value: "published",
                label: `Terbit (${data?.events.filter((e) => e.status === "published").length ?? 0})`,
              },
              {
                value: "draft",
                label: `Draf (${data?.events.filter((e) => e.status === "draft").length ?? 0})`,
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
                    ? "border-[var(--sme-blue)] bg-[var(--sme-blue)] text-white"
                    : "border-[var(--border-strong)] bg-white text-[var(--ink)] hover:border-[var(--sme-blue)]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Inline Draft/Event Preview Drawer */}
        {previewEvent && (
          <section
            aria-label="Panel pratinjau kegiatan"
            className="rounded border-2 border-[var(--sme-blue)] bg-[var(--paper)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--sme-blue-border)] bg-[var(--sme-blue-soft)] px-4 py-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--sme-blue-dark)]">
                Pratinjau: {previewEvent.title}
              </p>
              <button
                type="button"
                onClick={() => setPreviewEvent(null)}
                className="inline-flex items-center gap-1 rounded border border-[var(--sme-blue-border)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--sme-blue-dark)] hover:bg-[var(--paper)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tutup</span>
              </button>
            </div>
            <EventDetailView
              event={previewEvent}
              poster={
                previewEvent.posterMediaId && data
                  ? data.mediaMap.get(previewEvent.posterMediaId) ?? null
                  : null
              }
              isPreview
            />
          </section>
        )}

        {/* Compact Events List */}
        {loading ? (
          <div className="space-y-3">
            <div className="h-20 rounded bg-[var(--paper-muted)]" />
            <div className="h-20 rounded bg-[var(--paper-muted)]" />
          </div>
        ) : events.length === 0 ? (
          <div className="rounded border border-[var(--border-hairline)] bg-white p-8 text-center space-y-2">
            <p className="font-heading text-lg font-bold text-[var(--ink)]">
              Belum ada kegiatan pada filter ini
            </p>
            <p className="text-sm text-[var(--ink-muted)]">
              Buat kegiatan baru atau ubah filter status di atas.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--border-hairline)] rounded border border-[var(--border-hairline)] bg-white">
            {events.map((evt) => {
              const badge = getEventStatusLabel(evt, referenceNow);
              return (
                <li
                  key={evt.id}
                  className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge label={badge.label} tone={badge.tone} />
                      <span className="text-xs font-semibold uppercase tracking-wide text-[var(--sme-blue)]">
                        {evt.category}
                      </span>
                      {evt.isDemoFixture && (
                        <span className="text-xs text-[var(--ink-muted)]">
                          Â· Fixture demo
                        </span>
                      )}
                    </div>
                    <h2 className="font-heading text-lg font-bold text-[var(--ink)]">
                      <Link
                        href={`/admin/events/${evt.id}`}
                        className="hover:text-[var(--sme-blue)] hover:underline"
                      >
                        {evt.title}
                      </Link>
                    </h2>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      {formatCompactDateTimeWib(evt.startAt)} Â·{" "}
                      {evt.location || "Lokasi belum diisi"}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] break-all">
                      Slug:{" "}
                      <code className="font-mono text-[var(--ink)]">
                        /events/{evt.slug}
                      </code>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      href={`/admin/events/${evt.id}`}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--paper)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sunting</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setPreviewEvent(evt)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[var(--border-strong)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pratinjau</span>
                    </button>

                    {evt.status === "published" && (
                      <Link
                        href={`/events/${evt.slug}`}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded bg-[var(--sme-blue)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
                      >
                        <span>Lihat publik</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}

                    {canPublishOrDelete(session.role) &&
                      (confirmDeleteId === evt.id ? (
                        <div className="inline-flex items-center gap-1.5 rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] px-2 py-1">
                          <button
                            type="button"
                            onClick={() => void handleDelete(evt)}
                            className="text-xs font-bold text-[var(--danger-text)] hover:underline px-1"
                          >
                            Ya, hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-xs font-medium text-[var(--ink-secondary)] hover:underline px-1"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(evt.id)}
                          aria-label={`Hapus kegiatan ${evt.title}`}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[var(--danger-border)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      ))}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      )}
    </AdminShell>
  );
}
