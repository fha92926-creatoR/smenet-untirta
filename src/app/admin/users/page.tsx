"use client";

import { Ban, Lock, Search, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { StatusBadge } from "@/components/StatusBadge";
import {
  blockAccountBySuperadmin,
  listAllAccountsForSuperadmin,
} from "@/features/auth/service";
import {
  getRoleShortLabel,
  isSuperadminRole,
  type AccountRole,
  type AuthSession,
  type PublicAccountProfile,
} from "@/features/auth/types";
import { useSmenetQuery } from "@/lib/use-smenet-data";

type RoleFilter = "all" | AccountRole;
type StatusFilter = "all" | "active" | "banned";

function UsersManagementContent({ session }: { session: AuthSession }) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [confirmBlockId, setConfirmBlockId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [blocking, setBlocking] = useState(false);

  const isSuper = isSuperadminRole(session.role);
  const fetcher = useCallback(async (): Promise<PublicAccountProfile[]> => {
    if (!isSuper) return [];
    return listAllAccountsForSuperadmin();
  }, [isSuper]);
  const { data: accounts, loading, error, reload } = useSmenetQuery(fetcher);

  if (!isSuper) {
    return (
      <section className="rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] p-6 space-y-3 max-w-xl">
        <div className="flex items-center gap-2 text-[var(--danger-text)]">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          <h2 className="font-heading text-lg font-bold">
            Akses Dibatasi Khusus Superadmin
          </h2>
        </div>
        <p className="text-sm text-[var(--ink-secondary)]">
          Daftar 40 akun resmi hanya dapat diakses oleh{" "}
          <strong>Superadmin (Chairman Divisi IT)</strong>. Akun Admin dan Staff
          tidak memiliki izin melihat maupun mengelola daftar 40 akun ini.
        </p>
        <Link
          href="/admin/dashboard"
          className="inline-flex min-h-[40px] items-center rounded bg-[var(--sme-blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
        >
          Kembali ke dashboard
        </Link>
      </section>
    );
  }

  const all = accounts ?? [];
  const activeCount = all.filter((a) => a.status === "active").length;
  const bannedCount = all.filter((a) => a.status === "banned").length;

  const filtered = all.filter((acc) => {
    if (roleFilter !== "all" && acc.role !== roleFilter) return false;
    if (statusFilter !== "all" && acc.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        acc.username.toLowerCase().includes(q) ||
        acc.accountCode.toLowerCase().includes(q) ||
        acc.displayName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleManualBlock = async (target: PublicAccountProfile) => {
    setBlocking(true);
    setActionMessage(null);
    try {
      await blockAccountBySuperadmin(
        target.id,
        "Dinonaktifkan manual oleh Chairman IT (Superadmin)",
      );
      setConfirmBlockId(null);
      setActionMessage(
        `Akun ${target.accountCode} (@${target.username}) telah dinonaktifkan/diblokir.`,
      );
      await reload();
    } catch (err) {
      setActionMessage(
        err instanceof Error ? err.message : "Gagal memblokir akun.",
      );
    } finally {
      setBlocking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Closed 40-Account Policy Summary */}
      <section className="rounded border border-[var(--sme-blue-border)] bg-[var(--sme-blue-soft)] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Lock
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sme-blue)]"
            aria-hidden="true"
          />
          <div className="space-y-0.5 text-sm">
            <p className="font-bold text-[var(--sme-blue-dark)]">
              Kapasitas Terkunci: {all.length} / 40 Akun Tetap
            </p>
            <p className="text-xs text-[var(--ink)]">
              Terdiri dari 1 Superadmin, 4 Admin, dan 35 Staff. Tidak ada
              penambahan akun baru. Akun yang mengubah username/password lebih
              dari 3x otomatis hangus (diblokir).
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0 text-xs font-semibold">
          <span className="rounded border border-[var(--sme-green-border)] bg-[var(--sme-green-soft)] px-2.5 py-1 text-[var(--sme-green-text)]">
            Aktif: {activeCount}
          </span>
          <span className="rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-1 text-[var(--danger-text)]">
            Hangus / Diblokir: {bannedCount}
          </span>
        </div>
      </section>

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

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari username atau kode SMN-..."
            aria-label="Cari akun resmi"
            className="w-full rounded border border-[var(--border-strong)] bg-white py-2 pl-9 pr-3 text-sm text-[var(--ink)]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter peran akun"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}
            className="min-h-[38px] rounded border border-[var(--border-strong)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
          >
            <option value="all">Semua peran (40)</option>
            <option value="superadmin">Superadmin (1)</option>
            <option value="admin">Admin (4)</option>
            <option value="staff">Staff (35)</option>
          </select>

          <select
            aria-label="Filter status akun"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="min-h-[38px] rounded border border-[var(--border-strong)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
          >
            <option value="all">Semua status</option>
            <option value="active">Aktif</option>
            <option value="banned">Hangus / Diblokir</option>
          </select>
        </div>
      </div>

      {/* 40-Account Table */}
      <div className="overflow-x-auto rounded border border-[var(--border-hairline)] bg-white">
        {loading ? (
          <p className="p-6 text-sm text-[var(--ink-muted)]">
            Memuat daftar 40 akun resmi...
          </p>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-sm text-[var(--ink-muted)]">
            Tidak ada akun yang cocok dengan filter pencarian.
          </p>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--paper)] text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                <th scope="col" className="px-4 py-3">
                  Kode
                </th>
                <th scope="col" className="px-4 py-3">
                  Username &amp; Label
                </th>
                <th scope="col" className="px-4 py-3">
                  Peran
                </th>
                <th scope="col" className="px-4 py-3">
                  Kuota Ubah
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE6DD]">
              {filtered.map((acc) => {
                const roleTone =
                  acc.role === "superadmin"
                    ? "blue"
                    : acc.role === "admin"
                      ? "open"
                      : "past";
                return (
                  <tr key={acc.id} className="hover:bg-[var(--paper)]/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[var(--ink-secondary)] whitespace-nowrap">
                      {acc.accountCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-sm font-semibold text-[var(--ink)]">
                        @{acc.username}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)]">{acc.displayName}</p>
                      {acc.bannedReason && (
                        <p className="mt-0.5 text-[11px] text-[var(--danger-solid)]">
                          Alasan: {acc.bannedReason}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge
                        label={getRoleShortLabel(acc.role)}
                        tone={roleTone}
                      />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">
                      <span
                        className={
                          acc.credentialChangesCount >= acc.maxCredentialChanges
                            ? "font-bold text-[var(--danger-solid)]"
                            : "text-[var(--ink)]"
                        }
                      >
                        {acc.credentialChangesCount} / {acc.maxCredentialChanges}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {acc.status === "active" ? (
                        <StatusBadge label="Aktif" tone="open" />
                      ) : (
                        <StatusBadge label="Hangus / Diblokir" tone="closed" />
                      )}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {acc.role === "superadmin" ? (
                        <span className="text-xs font-medium text-[var(--ink-muted)]">
                          Superadmin (Anda)
                        </span>
                      ) : acc.status === "banned" ? (
                        <span className="text-xs font-medium text-[var(--danger-solid)]">
                          Nonaktif permanen
                        </span>
                      ) : confirmBlockId === acc.id ? (
                        <div className="inline-flex items-center gap-2 rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-1">
                          <button
                            type="button"
                            disabled={blocking}
                            onClick={() => void handleManualBlock(acc)}
                            className="text-xs font-bold text-[var(--danger-text)] hover:underline"
                          >
                            Ya, blokir
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmBlockId(null)}
                            className="text-xs text-[var(--ink-secondary)] hover:underline"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmBlockId(acc.id)}
                          className="inline-flex items-center gap-1 rounded border border-[var(--danger-border)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
                        >
                          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Blokir</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <AdminShell
      title="Daftar 40 Akun Resmi SMENET"
      subtitle="Pemantauan kapasitas terkunci (1 Superadmin, 4 Admin, 35 Staff), kuota perubahan 3x, dan status blokir."
    >
      {(session) => <UsersManagementContent session={session} />}
    </AdminShell>
  );
}
