"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  ShieldAlert,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { StatusBadge } from "@/components/StatusBadge";
import { changeMyCredentials } from "@/features/auth/service";
import {
  getRoleDisplayLabel,
  type AuthSession,
} from "@/features/auth/types";

function AccountSettingsContent({ session }: { session: AuthSession }) {
  const router = useRouter();
  const [newUsername, setNewUsername] = useState(session.username);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    message: string;
  } | null>(null);

  const used = session.credentialChangesCount;
  const max = session.maxCredentialChanges;
  const remaining = Math.max(0, max - used);
  const quotaExhausted = remaining === 0;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFeedback(null);

    if (!currentPassword) {
      setFeedback({
        kind: "error",
        message: "Masukkan password saat ini untuk verifikasi.",
      });
      return;
    }

    if (newPassword.trim() && newPassword !== confirmPassword) {
      setFeedback({
        kind: "error",
        message: "Konfirmasi password baru tidak sama dengan password baru.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const result = await changeMyCredentials({
        currentPassword,
        newUsername,
        newPassword: newPassword.trim() || undefined,
      });

      if (result.banned) {
        router.replace("/admin/login?banned=1");
        return;
      }

      if (!result.ok) {
        setFeedback({ kind: "error", message: result.message });
        return;
      }

      setFeedback({ kind: "success", message: result.message });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      if (result.session) {
        setNewUsername(result.session.username);
      }
    } catch (err) {
      setFeedback({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat mengubah kredensial.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Account Profile & Quota Card */}
      <section className="rounded border border-[var(--border-hairline)] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]">
              Identitas Akun Tetap Â· {session.accountCode}
            </p>
            <h2 className="font-heading text-xl font-bold text-[var(--ink)]">
              {session.displayName}
            </h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              Username aktif:{" "}
              <code className="rounded bg-[var(--paper-muted)] px-1.5 py-0.5 font-mono font-semibold text-[var(--ink)]">
                @{session.username}
              </code>{" "}
              Â· {getRoleDisplayLabel(session.role)}
            </p>
          </div>
          <StatusBadge label="Aktif" tone="open" />
        </div>

        {/* 3x Change Quota Visualizer */}
        <div
          className={`rounded border p-4 space-y-3 ${
            quotaExhausted
              ? "border-[var(--danger-solid)] bg-[var(--danger-bg)]"
              : remaining === 1
                ? "border-[var(--border-strong)] bg-[var(--paper-muted)]"
                : "border-[var(--sme-blue-border)] bg-[var(--sme-blue-soft)]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-[var(--ink)]">
              Kuota Perubahan Username / Password: {used} dari {max} terpakai
            </p>
            <span
              className={`rounded px-2 py-0.5 text-xs font-bold ${
                quotaExhausted
                  ? "bg-[var(--danger-solid)] text-white"
                  : "bg-white text-[var(--sme-blue-dark)]"
              }`}
            >
              Sisa {remaining} kali
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2" aria-hidden="true">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className={`h-2.5 rounded ${
                  slot <= used
                    ? quotaExhausted
                      ? "bg-[var(--danger-solid)]"
                      : "bg-[var(--sme-blue)]"
                    : "bg-white border border-[var(--border-strong)]"
                }`}
              />
            ))}
          </div>

          {quotaExhausted ? (
            <div className="flex items-start gap-2 text-xs text-[var(--danger-text)]">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <p className="leading-relaxed">
                <strong>Peringatan Keras:</strong> Anda sudah menggunakan seluruh
                3 kuota perubahan. Mengirim perubahan username atau password lagi
                (percobaan ke-4) akan <strong>otomatis memblokir/menghanguskan</strong>{" "}
                akun Anda dan langsung mengakhiri sesi ini.
              </p>
            </div>
          ) : (
            <p className="text-xs leading-relaxed text-[var(--ink)]">
              Setiap penyimpanan perubahan username dan/atau password mengurangi
              1 kuota. Jika Anda mencoba mengubah melebihi 3 kali, akun akan
              otomatis diblokir/hangus.
            </p>
          )}
        </div>
      </section>

      {/* Change Username / Password Form */}
      <section className="rounded border border-[var(--border-hairline)] bg-white p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[var(--sme-blue)]" aria-hidden="true" />
            <h2 className="font-heading text-lg font-bold text-[var(--ink)]">
              Ubah Username atau Password
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)]"
          >
            {showPasswords ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sembunyikan sandi</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tampilkan sandi</span>
              </>
            )}
          </button>
        </div>

        {feedback && (
          <div
            role={feedback.kind === "error" ? "alert" : "status"}
            className={`rounded border p-4 flex items-start gap-2.5 text-sm ${
              feedback.kind === "success"
                ? "border-[var(--sme-green-border)] bg-[var(--sme-green-soft)] text-[var(--sme-green-text)]"
                : "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
            }`}
          >
            {feedback.kind === "success" ? (
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sme-green)]"
                aria-hidden="true"
              />
            ) : (
              <ShieldAlert
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--danger-text)]"
                aria-hidden="true"
              />
            )}
            <p className="leading-relaxed">{feedback.message}</p>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="acc-current-password"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              Password saat ini <span className="text-[var(--danger-text)]">*</span>
            </label>
            <input
              id="acc-current-password"
              type={showPasswords ? "text" : "password"}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Wajib diisi untuk verifikasi pemilik akun"
              className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm font-mono text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="acc-new-username"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              Username (biarkan sama jika tidak ingin mengganti username)
            </label>
            <input
              id="acc-new-username"
              type="text"
              autoCapitalize="none"
              spellCheck={false}
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm font-mono text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)]"
            />
            <p className="text-xs text-[var(--ink-muted)]">
              3 sampai 32 karakter huruf kecil, angka, titik (.), garis bawah
              (_), atau tanda hubung (-).
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="acc-new-password"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                Password baru (opsional)
              </label>
              <input
                id="acc-new-password"
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm font-mono text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="acc-confirm-password"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                Konfirmasi password baru
              </label>
              <input
                id="acc-confirm-password"
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru"
                className="w-full rounded border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm font-mono text-[var(--ink)] dark:bg-[var(--surface)] dark:text-[var(--ink)]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[var(--ink-muted)]">
              {quotaExhausted
                ? "Kuota 3x sudah habis. Menyimpan perubahan lagi akan memblokir akun ini."
                : "Mengganti username dan password bersamaan dalam satu kali klik dihitung sebagai 1 perubahan."}
            </p>
            <button
              type="submit"
              disabled={submitting}
              className={`inline-flex min-h-[44px] shrink-0 items-center justify-center rounded px-5 py-2 text-sm font-semibold text-white disabled:opacity-60 ${
                quotaExhausted
                  ? "bg-[var(--danger-solid-hover)] hover:bg-[var(--danger-solid-hover)]"
                  : "bg-[var(--sme-blue)] hover:bg-[var(--sme-blue-dark)]"
              }`}
            >
              {submitting
                ? "Memproses..."
                : quotaExhausted
                  ? "Kirim Perubahan (Memicu Ban)"
                  : "Simpan Perubahan Kredensial"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function AdminAccountPage() {
  return (
    <AdminShell
      title="Pengaturan Akun Saya"
      subtitle="Kelola username dan password akun resmi Anda (batas maksimal 3 kali perubahan)."
    >
      {(session) => (
        <AccountSettingsContent key={session.userId} session={session} />
      )}
    </AdminShell>
  );
}
