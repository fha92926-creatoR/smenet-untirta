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
} from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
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
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded bg-[#006AA6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005282]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Buat kegiatan</span>
          </Link>
          <Link
            href="/admin/publications/new"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[#1A232B] bg-white px-4 py-2 text-sm font-semibold text-[#1A232B] hover:bg-[#1A232B] hover:text-white"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Buat publikasi</span>
          </Link>
        </>
      }
    >
      {(session: AuthSession) => (
      <div className="space-y-6">
        {/* Active Account & Role Shortcuts */}
        <section className="rounded border border-[#DDD9D0] bg-white p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5 text-sm">
            <p className="font-semibold text-[#1A232B]">
              {session.displayName}{" "}
              <code className="rounded bg-[#F3F1EB] px-1.5 py-0.5 font-mono text-xs text-[#005282]">
                @{session.username}
              </code>
            </p>
            <p className="text-xs text-[#5C6975]">
              {getRoleDisplayLabel(session.role)} · Kuota ubah kredensial:{" "}
              <strong className="text-[#1A232B]">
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
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[#006AA6] bg-[#EAF4FA] px-3.5 py-1.5 text-xs font-semibold text-[#005282] hover:bg-[#dceef8]"
              >
                <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sunting Struktur</span>
              </Link>
            )}
            {isSuperadminRole(session.role) && (
              <Link
                href="/admin/users"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded bg-[#006AA6] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#005282]"
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pantau 40 Akun</span>
              </Link>
            )}
            <Link
              href="/admin/account"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[#C8C3B8] bg-[#FAF9F6] px-3.5 py-1.5 text-xs font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pengaturan Akun</span>
            </Link>
          </div>
        </section>
        {error && (
          <div
            role="alert"
            className="rounded border border-[#E0B4B4] bg-[#FDF2F2] p-4 text-sm text-[#7A2020]"
          >
            {error}
          </div>
        )}

        {resetMessage && (
          <div
            role="status"
            className="rounded border border-[#C6DDA7] bg-[#EEF6E4] p-3.5 text-sm text-[#2F5B12]"
          >
            {resetMessage}
          </div>
        )}

        {/* Real-Time WIB Clock & Storage Info Banner */}
        <section
          aria-label="Waktu real-time WIB"
          className="rounded border border-[#BCDCEE] bg-[#EAF4FA] p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <Clock
              className="mt-0.5 h-5 w-5 shrink-0 text-[#006AA6]"
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#005282]">
                <span
                  className="h-2 w-2 rounded-full bg-[#507B1B]"
                  aria-hidden="true"
                />
                <span>Waktu Real-Time (WIB · Asia/Jakarta)</span>
              </p>
              <p className="font-heading text-lg font-bold text-[#1A232B] tabular-nums">
                {clock.fullLabel}
              </p>
              <p className="text-xs text-[#2E3A44]">
                Berjalan real-time mengikuti Waktu Indonesia Barat (WIB) untuk
                menentukan agenda terdekat di beranda, kelompok Mendatang/Arsip,
                dan status tenggat pendaftaran.
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded border border-[#006AA6] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#006AA6] hover:bg-[#FAF9F6]"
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
          <div className="rounded border border-[#DDD9D0] bg-white p-4">
            <p className="text-xs font-semibold text-[#5C6975]">
              Kegiatan Mendatang
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-[#006AA6]">
              {loading ? "..." : upcoming.length}
            </p>
            <p className="text-xs text-[#5C6975]">{archive.length} arsip selesai</p>
          </div>

          <div className="rounded border border-[#DDD9D0] bg-white p-4">
            <p className="text-xs font-semibold text-[#5C6975]">Draf Kegiatan</p>
            <p className="mt-1 font-heading text-2xl font-bold text-[#1A232B]">
              {loading ? "..." : draftEvents.length}
            </p>
            <p className="text-xs text-[#5C6975]">Hanya tampil di admin</p>
          </div>

          <div className="rounded border border-[#DDD9D0] bg-white p-4">
            <p className="text-xs font-semibold text-[#5C6975]">
              Publikasi Terbit
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-[#507B1B]">
              {loading ? "..." : publishedPubs.length}
            </p>
            <p className="text-xs text-[#5C6975]">Tampil di daftar bacaan</p>
          </div>

          <div className="rounded border border-[#DDD9D0] bg-white p-4">
            <p className="text-xs font-semibold text-[#5C6975]">
              Draf Publikasi
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-[#1A232B]">
              {loading ? "..." : draftPubs.length}
            </p>
            <p className="text-xs text-[#5C6975]">Menunggu peninjauan</p>
          </div>

          <div className="col-span-2 lg:col-span-1 rounded border border-[#DDD9D0] bg-white p-4">
            <p className="text-xs font-semibold text-[#5C6975]">Aset Media</p>
            <p className="mt-1 font-heading text-2xl font-bold text-[#1A232B]">
              {loading ? "..." : media.length}
            </p>
            <Link
              href="/admin/media"
              className="text-xs font-semibold text-[#006AA6] hover:underline"
            >
              Kelola pustaka media
            </Link>
          </div>
        </section>

        {/* Active Home Featured Event Monitor */}
        <section className="rounded border border-[#DDD9D0] bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6]">
                Panel Agenda Utama di Beranda (/)
              </p>
              <h2 className="font-heading text-lg font-bold text-[#1A232B]">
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
            <div className="flex flex-col gap-3 border-t border-[#EAE6DD] pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-[#42505C]">
                <p className="font-semibold text-[#1A232B]">
                  {formatDateTimeWib(homeAgenda.event.startAt)}
                </p>
                <p className="text-xs text-[#5C6975]">
                  Slug publik: <code className="font-mono">/events/{homeAgenda.event.slug}</code>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/admin/events/${homeAgenda.event.id}`}
                  className="inline-flex min-h-[36px] items-center rounded border border-[#C8C3B8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
                >
                  Sunting kegiatan
                </Link>
                <Link
                  href={`/events/${homeAgenda.event.slug}`}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded bg-[#006AA6] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#005282]"
                >
                  <span>Lihat halaman publik</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#5C6975]">
              Terbitkan kegiatan baru untuk menampilkannya di beranda.
            </p>
          )}
        </section>

        {/* Two-column Compact Admin Tables: Kegiatan & Publikasi */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded border border-[#DDD9D0] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[#EAE6DD] pb-2.5">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#1A232B]">
                <Calendar className="h-4 w-4 text-[#006AA6]" aria-hidden="true" />
                <span>Daftar Kegiatan ({events.length})</span>
              </h2>
              <Link
                href="/admin/events"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#006AA6] hover:underline"
              >
                <span>Kelola semua</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full table-fixed border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EAE6DD] text-xs font-semibold uppercase tracking-wide text-[#5C6975]">
                    <th scope="col" className="pb-2 pr-3 font-semibold">
                      Judul &amp; Jadwal
                    </th>
                    <th scope="col" className="w-36 pb-2 text-right font-semibold">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE6DD]">
                  {events.slice(0, 5).map((evt) => (
                    <tr key={evt.id}>
                      <td className="py-2.5 pr-3 align-top">
                        <Link
                          href={`/admin/events/${evt.id}`}
                          className="block truncate text-sm font-semibold text-[#1A232B] hover:text-[#006AA6] hover:underline"
                        >
                          {evt.title}
                        </Link>
                        <p className="truncate text-xs text-[#5C6975]">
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

          <section className="rounded border border-[#DDD9D0] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[#EAE6DD] pb-2.5">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#1A232B]">
                <FileText className="h-4 w-4 text-[#507B1B]" aria-hidden="true" />
                <span>Daftar Publikasi ({publications.length})</span>
              </h2>
              <Link
                href="/admin/publications"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#006AA6] hover:underline"
              >
                <span>Kelola semua</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full table-fixed border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EAE6DD] text-xs font-semibold uppercase tracking-wide text-[#5C6975]">
                    <th scope="col" className="pb-2 pr-3 font-semibold">
                      Judul &amp; Penulis
                    </th>
                    <th scope="col" className="w-24 pb-2 text-right font-semibold">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE6DD]">
                  {publications.slice(0, 5).map((pub) => (
                    <tr key={pub.id}>
                      <td className="py-2.5 pr-3 align-top">
                        <Link
                          href={`/admin/publications/${pub.id}`}
                          className="block truncate text-sm font-semibold text-[#1A232B] hover:text-[#006AA6] hover:underline"
                        >
                          {pub.title}
                        </Link>
                        <p className="truncate text-xs text-[#5C6975]">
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
          <section className="rounded border border-[#DDD9D0] bg-[#F3F1EB] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <ImageIcon
                className="mt-0.5 h-4 w-4 shrink-0 text-[#5C6975]"
                aria-hidden="true"
              />
              <div className="text-xs text-[#42505C]">
                <p className="font-semibold text-[#1A232B]">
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
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded border border-[#C8C3B8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1A232B] hover:border-[#7A2020] hover:text-[#7A2020]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Atur ulang konten contoh</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="text-xs font-semibold text-[#7A2020]">
                  Kembalikan konten awal?
                </span>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={handleResetDemo}
                  className="inline-flex min-h-[36px] items-center rounded bg-[#7A2020] px-3 py-1 text-xs font-semibold text-white hover:bg-[#5f1818]"
                >
                  {resetting ? "Memulihkan..." : "Ya, atur ulang"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="inline-flex min-h-[36px] items-center rounded border border-[#C8C3B8] bg-white px-3 py-1 text-xs font-semibold text-[#1A232B]"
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
