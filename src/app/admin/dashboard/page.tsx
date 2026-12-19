"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  FileText,
  GitBranch,
  Image as ImageIcon,
  KeyRound,
  Plus,
  RotateCcw,
  Users,
  Download,
  FileType,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useState, useRef, useEffect } from "react";
import { AdminShell } from "@/components/AdminShell";
import { StatusBadge } from "@/components/StatusBadge";
import {
  canPublishOrDelete,
  getRoleDisplayLabel,
  isSuperadminRole,
  type AuthSession,
} from "@/features/auth/types";
import {
  getEventStatusLabel,
  partitionPublishedEvents,
  selectHomeAgendaEvent,
} from "@/features/events/rules";
import { listAllEvents } from "@/features/events/service";
import type { Event } from "@/features/events/types";
import { listMediaAssets } from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import { listAllPublications } from "@/features/publications/service";
import type { Publication } from "@/features/publications/types";
import { resetDemoDatabase } from "@/lib/db";
import { formatDateTimeWib, formatShortDateWib } from "@/lib/demo-clock";
import { useLiveWibClock } from "@/lib/use-live-wib-clock";
import { useSmenetQuery } from "@/lib/use-smenet-data";

interface DashboardPayload {
  events: Event[];
  publications: Publication[];
  media: MediaAsset[];
}

export default function AdminDashboardPage() {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetcher = useCallback(async (): Promise<DashboardPayload> => {
    const [events, publications, media] = await Promise.all([
      listAllEvents(),
      listAllPublications(),
      listMediaAssets(),
    ]);
    return { events, publications, media };
  }, []);

  const { data, loading, error, reload } = useSmenetQuery(fetcher);
  const clock = useLiveWibClock();
  const referenceNow = clock.now ?? undefined;

  const events = data?.events ?? [];
  const publications = data?.publications ?? [];
  const media = data?.media ?? [];

  const { upcoming, archive } = partitionPublishedEvents(events, referenceNow);
  const draftEvents = events.filter((e) => e.status === "draft");
  const publishedPubs = publications.filter((p) => p.status === "published");
  const draftPubs = publications.filter((p) => p.status === "draft");
  const homeAgenda = selectHomeAgendaEvent(events, referenceNow);

  const handleResetDemo = async () => {
    setResetting(true);
    setResetMessage(null);
    try {
      await resetDemoDatabase();
      await reload();
      setConfirmReset(false);
      setResetMessage(
        "Data contoh awal berhasil dipulihkan. Seluruh fixture siap dipakai untuk demo.",
      );
    } catch (err) {
      setResetMessage(
        err instanceof Error ? err.message : "Gagal mengatur ulang data demo.",
      );
    } finally {
      setResetting(false);
    }
  };

  return (
    <AdminShell
      title="Dashboard Pengurus"
      subtitle="Ringkasan konten SMENET UNTIRTA, status akun, dan pintasan publikasi."
      actions={
        <>
          <Link
            href="/admin/events/new"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded bg-[var(--sme-blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Buat kegiatan</span>
          </Link>
          <Link
            href="/admin/publications/new"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[var(--ink)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Buat publikasi</span>
          </Link>
          <div className="relative" aria-label="Ekspor laporan PDF" ref={exportMenuRef}>
            <button
              type="button"
              onClick={() => setExportMenuOpen(!exportMenuOpen)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
              aria-haspopup="true"
              aria-expanded={exportMenuOpen}
              aria-label="Menu ekspor laporan"
            >
              <FileType className="h-4 w-4" aria-hidden="true" />
              <span>Ekspor PDF</span>
            </button>
            {exportMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-56 rounded border border-[var(--border-strong)] bg-[var(--surface)] shadow-lg py-1 z-50"
                role="menu"
              >
                <a
                  href="/api/export/events?format=pdf"
                  role="menuitem"
                  className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--ink)] hover:bg-[var(--paper-muted)]"
                >
                  <FileText className="h-4 w-4 text-[var(--sme-blue)]" aria-hidden="true" />
                  <span>Laporan Kegiatan</span>
                </a>
                <a
                  href="/api/export/publications?format=pdf"
                  role="menuitem"
                  className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--ink)] hover:bg-[var(--paper-muted)]"
                >
                  <FileText className="h-4 w-4 text-[var(--sme-green)]" aria-hidden="true" />
                  <span>Daftar Publikasi</span>
                </a>
                <a
                  href="/api/export/people?format=pdf"
                  role="menuitem"
                  className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--ink)] hover:bg-[var(--paper-muted)]"
                >
                  <Users className="h-4 w-4 text-[var(--sme-blue)]" aria-hidden="true" />
                  <span>Struktur Pengurus</span>
                </a>
                <a
                  href="/api/export/org-chart?format=pdf"
                  role="menuitem"
                  className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--ink)] hover:bg-[var(--paper-muted)]"
                >
                  <GitBranch className="h-4 w-4 text-[var(--sme-blue)]" aria-hidden="true" />
                  <span>Diagram Struktur</span>
                </a>
              </div>
            )}
          </div>
        </>
      }
    >
      {(session: AuthSession) => (
      <div className="space-y-6">
        {/* Active Account & Role Shortcuts */}
        <section className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5 text-sm">
            <p className="font-semibold text-[var(--ink)]">
              {session.displayName}{" "}
              <code className="rounded bg-[var(--paper-muted)] px-1.5 py-0.5 font-mono text-xs text-[var(--sme-blue-dark)]">
                @{session.username}
              </code>
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              {getRoleDisplayLabel(session.role)} · Kuota ubah kredensial:{" "}
              <strong className="text-[var(--ink)]">
                {session.credentialChangesCount}/{session.maxCredentialChanges}
              </strong>{" "}
              (sisa{" "}
              {Math.max(
                0,
                session.maxCredentialChanges - session.credentialChangesCount,
              )}{" "}
              kali)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {canPublishOrDelete(session.role) && (
              <Link
                href="/admin/organization"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[var(--sme-blue)] bg-[var(--sme-blue-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--sme-blue-dark)] hover:bg-[var(--sme-blue-border)]"
              >
                <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sunting Struktur</span>
              </Link>
            )}
            {isSuperadminRole(session.role) && (
              <Link
                href="/admin/users"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded bg-[var(--sme-blue)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pantau 40 Akun</span>
              </Link>
            )}
            <Link
              href="/admin/account"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[var(--border-strong)] bg-[var(--paper-muted)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pengaturan Akun</span>
            </Link>
          </div>
        </section>
        {error && (
          <div
            role="alert"
            className="rounded border border-[var(--sme-green-border)] bg-[var(--sme-green-soft)] p-4 text-sm text-[var(--sme-green)]"
          >
            {error}
          </div>
        )}

        {resetMessage && (
          <div
            role="status"
            className="rounded border border-[var(--sme-green-border)] bg-[var(--sme-green-soft)] p-3.5 text-sm text-[var(--sme-green)]"
          >
            {resetMessage}
          </div>
        )}

        {/* Real-Time WIB Clock & Storage Info Banner */}
        <section
          aria-label="Waktu real-time WIB"
          className="rounded border border-[var(--sme-blue-border)] bg-[var(--sme-blue-soft)] p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <Clock
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sme-blue)]"
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--sme-blue-dark)]">
                <span
                  className="h-2 w-2 rounded-full bg-[var(--sme-green)]"
                  aria-hidden="true"
                />
                <span>Waktu Real-Time (WIB · Asia/Jakarta)</span>
              </p>
              <p className="font-heading text-lg font-bold text-[var(--ink)] tabular-nums">
                {clock.fullLabel}
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                Berjalan real-time mengikuti Waktu Indonesia Barat (WIB) untuk
                menentukan agenda terdekat di beranda, kelompok Mendatang/Arsip,
                dan status tenggat pendaftaran.
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded border border-[var(--sme-blue)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--sme-blue)] hover:bg-[var(--paper-muted)]"
          >
            <span>Lihat beranda publik</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </section>

        {/* Compact Status Summary */}
        <section
          aria-label="Ringkasan jumlah konten"
          className="grid gap-3 grid-cols-2 lg:grid-cols-5"
        >
          <div className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
            <p className="text-xs font-semibold text-[var(--ink-muted)]">
              Kegiatan Mendatang
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-[var(--sme-blue)]">
              {loading ? "..." : upcoming.length}
            </p>
            <p className="text-xs text-[var(--ink-muted)]">{archive.length} arsip selesai</p>
          </div>

          <div className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
            <p className="text-xs font-semibold text-[var(--ink-muted)]">Draf Kegiatan</p>
            <p className="mt-1 font-heading text-2xl font-bold text-[var(--ink)]">
              {loading ? "..." : draftEvents.length}
            </p>
            <p className="text-xs text-[var(--ink-muted)]">Hanya tampil di admin</p>
          </div>

          <div className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
            <p className="text-xs font-semibold text-[var(--ink-muted)]">
              Publikasi Terbit
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-[var(--sme-green)]">
              {loading ? "..." : publishedPubs.length}
            </p>
            <p className="text-xs text-[var(--ink-muted)]">Tampil di daftar bacaan</p>
          </div>

          <div className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
            <p className="text-xs font-semibold text-[var(--ink-muted)]">
              Draf Publikasi
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-[var(--ink)]">
              {loading ? "..." : draftPubs.length}
            </p>
            <p className="text-xs text-[var(--ink-muted)]">Menunggu peninjauan</p>
          </div>

          <div className="col-span-2 lg:col-span-1 rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
            <p className="text-xs font-semibold text-[var(--ink-muted)]">Aset Media</p>
            <p className="mt-1 font-heading text-2xl font-bold text-[var(--ink)]">
              {loading ? "..." : media.length}
            </p>
            <Link
              href="/admin/media"
              className="text-xs font-semibold text-[var(--sme-blue)] hover:underline"
            >
              Kelola pustaka media
            </Link>
          </div>
        </section>

        {/* Active Home Featured Event Monitor */}
        <section className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--sme-blue)]">
                Panel Agenda Utama di Beranda (/)
              </p>
              <h2 className="font-heading text-lg font-bold text-[var(--ink)]">
                {homeAgenda.kind === "upcoming"
                  ? homeAgenda.event.title
                  : homeAgenda.kind === "latest_archive"
                    ? `Fallback Arsip: ${homeAgenda.event.title}`
                    : "Belum ada kegiatan terbit"}
              </h2>
            </div>
            {homeAgenda.event && (
              <StatusBadge
                {...getEventStatusLabel(homeAgenda.event, referenceNow)}
              />
            )}
          </div>

          {homeAgenda.event ? (
            <div className="flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-[var(--ink-secondary)]">
                <p className="font-semibold text-[var(--ink)]">
                  {formatDateTimeWib(homeAgenda.event.startAt)}
                </p>
                <p className="text-xs text-[var(--ink-muted)]">
                  Slug publik: <code className="font-mono">/events/{homeAgenda.event.slug}</code>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/admin/events/${homeAgenda.event.id}`}
                  className="inline-flex min-h-[36px] items-center rounded border border-[var(--border-strong)] bg-[var(--paper-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
                >
                  Sunting kegiatan
                </Link>
                <Link
                  href={`/events/${homeAgenda.event.slug}`}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded bg-[var(--sme-blue)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
                >
                  <span>Lihat halaman publik</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[var(--ink-muted)]">
              Terbitkan kegiatan baru untuk menampilkannya di beranda.
            </p>
          )}
        </section>

        {/* Two-column Compact Admin Tables: Kegiatan & Publikasi */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--ink)]">
                <Calendar className="h-4 w-4 text-[var(--sme-blue)]" aria-hidden="true" />
                <span>Daftar Kegiatan ({events.length})</span>
              </h2>
              <Link
                href="/admin/events"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--sme-blue)] hover:underline"
              >
                <span>Kelola semua</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full table-fixed border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                    <th scope="col" className="pb-2 pr-3 font-semibold">
                      Judul &amp; Jadwal
                    </th>
                    <th scope="col" className="w-36 pb-2 text-right font-semibold">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {events.slice(0, 5).map((evt) => (
                    <tr key={evt.id}>
                      <td className="py-2.5 pr-3 align-top">
                        <Link
                          href={`/admin/events/${evt.id}`}
                          className="block truncate text-sm font-semibold text-[var(--ink)] hover:text-[var(--sme-blue)] hover:underline"
                        >
                          {evt.title}
                        </Link>
                        <p className="truncate text-xs text-[var(--ink-muted)]">
                          {evt.category} · {formatShortDateWib(evt.startAt)}
                        </p>
                      </td>
                      <td className="py-2.5 text-right align-top">
                        <StatusBadge
                          {...getEventStatusLabel(evt, referenceNow)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--ink)]">
                <FileText className="h-4 w-4 text-[var(--sme-green)]" aria-hidden="true" />
                <span>Daftar Publikasi ({publications.length})</span>
              </h2>
              <Link
                href="/admin/publications"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--sme-blue)] hover:underline"
              >
                <span>Kelola semua</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full table-fixed border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                    <th scope="col" className="pb-2 pr-3 font-semibold">
                      Judul &amp; Penulis
                    </th>
                    <th scope="col" className="w-24 pb-2 text-right font-semibold">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {publications.slice(0, 5).map((pub) => (
                    <tr key={pub.id}>
                      <td className="py-2.5 pr-3 align-top">
                        <Link
                          href={`/admin/publications/${pub.id}`}
                          className="block truncate text-sm font-semibold text-[var(--ink)] hover:text-[var(--sme-blue)] hover:underline"
                        >
                          {pub.title}
                        </Link>
                        <p className="truncate text-xs text-[var(--ink-muted)]">
                          {pub.category} · {pub.author || "Tanpa penulis"}
                        </p>
                      </td>
                      <td className="py-2.5 text-right align-top">
                        <StatusBadge
                          label={pub.status === "published" ? "Terbit" : "Draf"}
                          tone={pub.status === "published" ? "open" : "draft"}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Superadmin Content Reset Utility */}
        {isSuperadminRole(session.role) && (
          <section className="rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <ImageIcon
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                aria-hidden="true"
              />
              <div className="text-xs text-[var(--ink-secondary)]">
                <p className="font-semibold text-[var(--ink)]">
                  Pemeliharaan Konten Contoh Lokal (Khusus Superadmin)
                </p>
                <p>
                  Mengembalikan fixture contoh kegiatan, publikasi, dan media
                  tanpa menghapus 40 akun resmi maupun catatan blokirnya.
                </p>
              </div>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--sme-green)] hover:text-[var(--sme-green)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Atur ulang konten contoh</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="text-xs font-semibold text-[var(--sme-green)]">
                  Kembalikan konten awal?
                </span>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={handleResetDemo}
                  className="inline-flex min-h-[36px] items-center rounded bg-[var(--sme-green)] px-3 py-1 text-xs font-semibold text-white hover:bg-[var(--sme-green-accent)]"
                >
                  {resetting ? "Memulihkan..." : "Ya, atur ulang"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="inline-flex min-h-[36px] items-center rounded border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--ink)]"
                >
                  Batal
                </button>
              </div>
            )}
          </section>
        )}
      </div>
      )}
    </AdminShell>
  );
}