"use client";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ChapterBrand } from "@/components/ChapterBrand";
import {
  clearRecentBanNotice,
  hasRecentBanNotice,
  loginWithCredentials,
  logoutCurrentSession,
} from "@/features/auth/service";
import { getRoleDisplayLabel } from "@/features/auth/types";
import { useAuthSession } from "@/features/auth/use-auth-session";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bannedParam =
    searchParams.get("banned") === "1" || hasRecentBanNotice();

  const { session: existingSession, loading: sessionLoading } =
    useAuthSession();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBannedError, setIsBannedError] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    clearRecentBanNotice();
    setErrorMessage(null);
    setIsBannedError(false);
    setSubmitting(true);

    try {
      const result = await loginWithCredentials(username, password);
      if (!result.ok) {
        setErrorMessage(result.error ?? "Gagal masuk ke portal.");
        setIsBannedError(Boolean(result.banned));
        return;
      }
      router.push("/admin/dashboard");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Terjadi kesalahan saat masuk.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSwitchAccount = async () => {
    await logoutCurrentSession();
    setUsername("");
    setPassword("");
    setErrorMessage(null);
  };

  return (
    <section className="rounded border border-[var(--border-hairline)] border-t-4 border-t-[var(--sme-blue)] bg-[var(--surface)] p-6 sm:p-8 space-y-6">
      <div className="flex items-start justify-between gap-3">
        <ChapterBrand href="/" />
      </div>

      <div className="space-y-2 border-t border-[var(--border-hairline)] pt-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]">
          Portal Pengurus Tertutup Â· 40 Akun Resmi
        </p>
        <h1 className="font-editorial text-3xl font-normal leading-[1.1] text-[var(--ink)] sm:text-[2.25rem]">
          Masuk ke Portal SMENET UNTIRTA
        </h1>
        <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
          Gunakan username dan password resmi yang dibagikan oleh Chairman
          Divisi IT (1 Superadmin, 4 Admin, 35 Staff). Pendaftaran akun baru
          ditutup permanen.
        </p>
      </div>

      {bannedParam && !errorMessage && (
        <div
          role="alert"
          className="rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4 flex items-start gap-2.5 text-sm text-[var(--danger-text)]"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-bold">Akun Diblokir / Hangus Otomatis</p>
            <p className="text-xs leading-relaxed">
              Sesi Anda telah diakhiri karena percobaan perubahan username atau
              password melebihi batas maksimal 3 kali.
            </p>
          </div>
        </div>
      )}

      {!sessionLoading && existingSession ? (
        <div className="space-y-4 rounded border border-[var(--sme-blue-border)] bg-[var(--sme-blue-soft)] p-4">
          <div className="space-y-1 text-sm text-[var(--ink)]">
            <p className="font-semibold text-[var(--sme-blue-dark)]">
              Anda sudah masuk sebagai{" "}
              <code className="font-mono">@{existingSession.username}</code>
            </p>
            <p className="text-xs text-[var(--ink)]">
              {existingSession.displayName} Â·{" "}
              {getRoleDisplayLabel(existingSession.role)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/dashboard"
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded bg-[var(--sme-blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
            >
              <span>Buka dashboard</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => void handleSwitchAccount()}
              className="inline-flex min-h-[42px] items-center justify-center rounded border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--danger-solid)] hover:text-[var(--danger-text)]"
            >
              Ganti akun
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-username"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              Username akun resmi
            </label>
            <input
              id="login-username"
              name="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Contoh: chairman.it, admin.01, atau staff.01"
              className="w-full rounded border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm font-mono text-[var(--ink)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password akun resmi"
                className="w-full rounded border border-[var(--border-strong)] bg-[var(--surface)] py-2.5 pl-3.5 pr-11 text-sm font-mono text-[var(--ink)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-[var(--ink-muted)] hover:bg-[var(--paper-muted)] hover:text-[var(--ink)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className={`rounded border p-3.5 text-sm ${
                isBannedError
                  ? "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
                  : "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
              }`}
            >
              <p className="font-semibold">
                {isBannedError ? "Akses Ditolak Â· Akun Hangus" : "Gagal Masuk"}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed">{errorMessage}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded bg-[var(--sme-blue)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)] disabled:opacity-60 transition-colors"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? "Memverifikasi..." : "Masuk ke Portal"}</span>
          </button>
        </form>
      )}

      <div className="flex items-start gap-2.5 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--ink-muted)]">
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          Setiap akun hanya diperbolehkan mengubah username atau password
          maksimal <strong>3 kali</strong>. Percobaan perubahan melebihi batas
          tersebut akan otomatis memblokir/menghanguskan akun.
        </p>
      </div>
    </section>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--ink)]">
      <div className="flex h-1 w-full" aria-hidden="true">
        <div className="h-full w-4/5 bg-[var(--sme-blue)]" />
        <div className="h-full w-1/5 bg-[var(--sme-green-accent)]" />
      </div>

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sme-blue)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke halaman publik</span>
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-8 text-sm text-[var(--ink-muted)]">
              Memuat halaman masuk portal...
            </div>
          }
        >
          <LoginFormContent />
        </Suspense>
      </main>
    </div>
  );
}
