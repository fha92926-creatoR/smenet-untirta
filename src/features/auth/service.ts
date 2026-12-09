import { getDb, notifyDataChanged } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  createSaltHex,
  derivePasswordHashHex,
  verifyPasswordHash,
} from "./crypto";
import { MAX_CREDENTIAL_CHANGES } from "./provisioned-accounts";
import {
  normalizeUsername,
  USERNAME_REGEX,
  type AuthSession,
  type PublicAccountProfile,
  type StoredAccountRecord,
} from "./types";

const LOCAL_SESSION_KEY = "smenet_auth_session_v2";
export const BAN_NOTICE_STORAGE_KEY = "smenet_recent_ban_notice_v1";
export const SMENET_AUTH_CHANGED_EVENT = "smenet:auth-changed";

export function markRecentBanNotice(): void {
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(BAN_NOTICE_STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
  }
}

export function hasRecentBanNotice(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(BAN_NOTICE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function clearRecentBanNotice(): void {
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(BAN_NOTICE_STORAGE_KEY);
    } catch {
      // ignore
    }
  }
}

function emitAuthChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SMENET_AUTH_CHANGED_EVENT));
  }
}

function toPublicProfile(rec: StoredAccountRecord): PublicAccountProfile {
  return {
    id: rec.id,
    accountCode: rec.accountCode,
    username: rec.username,
    displayName: rec.displayName,
    role: rec.role,
    status: rec.status,
    credentialChangesCount: rec.credentialChangesCount,
    maxCredentialChanges: MAX_CREDENTIAL_CHANGES,
    lastCredentialChangeAt: rec.lastCredentialChangeAt,
    bannedAt: rec.bannedAt,
    bannedReason: rec.bannedReason,
  };
}

function toSession(
  rec: StoredAccountRecord,
  signedInAt: string,
): AuthSession {
  return {
    userId: rec.id,
    accountCode: rec.accountCode,
    username: rec.username,
    displayName: rec.displayName,
    role: rec.role,
    status: rec.status,
    credentialChangesCount: rec.credentialChangesCount,
    maxCredentialChanges: MAX_CREDENTIAL_CHANGES,
    signedInAt,
    backendMode: "local",
  };
}

function readLocalSessionId(): { userId: string; signedInAt: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<{
      userId: string;
      signedInAt: string;
    }>;
    if (!parsed || typeof parsed.userId !== "string") return null;
    return {
      userId: parsed.userId,
      signedInAt: parsed.signedInAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function saveLocalSessionId(userId: string, signedInAt: string): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(
      LOCAL_SESSION_KEY,
      JSON.stringify({ userId, signedInAt }),
    );
    emitAuthChanged();
  }
}

function clearLocalSessionId(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(LOCAL_SESSION_KEY);
    // Clean up legacy demo key if present
    window.localStorage.removeItem("smenet_demo_session_v1");
    emitAuthChanged();
  }
}

export interface LoginResult {
  ok: boolean;
  session?: AuthSession;
  banned?: boolean;
  error?: string;
}

export async function loginWithCredentials(
  rawUsername: string,
  password: string,
): Promise<LoginResult> {
  const username = normalizeUsername(rawUsername);
  if (!username || !password) {
    return {
      ok: false,
      error: "Masukkan username dan password akun resmi Anda.",
    };
  }

  if (isSupabaseConfigured()) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = (await res.json()) as LoginResult;
    if (data.ok) {
      emitAuthChanged();
    }
    return data;
  }

  const db = await getDb();
  const account = await db.getFromIndex("accounts", "by-username", username);

  if (!account) {
    return {
      ok: false,
      error:
        "Username atau password tidak sesuai. Portal ini hanya menerima 40 akun resmi yang telah ditetapkan.",
    };
  }

  if (account.status === "banned") {
    return {
      ok: false,
      banned: true,
      error: `Akun "${account.username}" telah diblokir/hangus (${account.bannedReason ?? "melebihi batas perubahan kredensial"}). Akses masuk ditolak permanen.`,
    };
  }

  const valid = await verifyPasswordHash(
    password,
    account.passwordSalt,
    account.passwordHash,
  );

  if (!valid) {
    return {
      ok: false,
      error: "Username atau password tidak sesuai. Periksa huruf besar dan kecil pada password.",
    };
  }

  const signedInAt = new Date().toISOString();
  saveLocalSessionId(account.id, signedInAt);
  return {
    ok: true,
    session: toSession(account, signedInAt),
  };
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  if (isSupabaseConfigured()) {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) return null;
      const data = (await res.json()) as { session: AuthSession | null };
      return data.session ?? null;
    } catch {
      return null;
    }
  }

  const stored = readLocalSessionId();
  if (!stored) return null;

  try {
    const db = await getDb();
    const account = await db.get("accounts", stored.userId);
    if (!account || account.status !== "active") {
      clearLocalSessionId();
      return null;
    }
    return toSession(account, stored.signedInAt);
  } catch {
    return null;
  }
}

export async function logoutCurrentSession(): Promise<void> {
  if (isSupabaseConfigured()) {
    await fetch("/api/auth/logout", { method: "POST" });
    emitAuthChanged();
    return;
  }
  clearLocalSessionId();
}

export interface ChangeCredentialsInput {
  currentPassword: string;
  newUsername?: string;
  newPassword?: string;
}

export interface ChangeCredentialsResult {
  ok: boolean;
  banned?: boolean;
  session?: AuthSession;
  remainingChanges?: number;
  message: string;
}

export async function changeMyCredentials(
  input: ChangeCredentialsInput,
): Promise<ChangeCredentialsResult> {
  if (isSupabaseConfigured()) {
    const res = await fetch("/api/auth/change-credentials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = (await res.json()) as ChangeCredentialsResult;
    if (data.banned) {
      markRecentBanNotice();
    }
    emitAuthChanged();
    return data;
  }

  const stored = readLocalSessionId();
  if (!stored) {
    return {
      ok: false,
      message: "Sesi login telah berakhir. Silakan masuk kembali.",
    };
  }

  const db = await getDb();
  const account = await db.get("accounts", stored.userId);
  if (!account) {
    clearLocalSessionId();
    return { ok: false, message: "Akun tidak ditemukan." };
  }

  if (account.status === "banned") {
    clearLocalSessionId();
    return {
      ok: false,
      banned: true,
      message: "Akun Anda berstatus diblokir/hangus dan tidak dapat digunakan.",
    };
  }

  // 1. Verify current password first (wrong password does NOT consume quota)
  if (!input.currentPassword) {
    return {
      ok: false,
      message: "Masukkan password saat ini untuk verifikasi.",
    };
  }

  const passwordValid = await verifyPasswordHash(
    input.currentPassword,
    account.passwordSalt,
    account.passwordHash,
  );
  if (!passwordValid) {
    return {
      ok: false,
      message: "Password saat ini tidak sesuai. Kuota perubahan Anda tidak berkurang.",
    };
  }

  const trimmedNewUsername =
    input.newUsername !== undefined
      ? normalizeUsername(input.newUsername)
      : account.username;
  const trimmedNewPassword = input.newPassword?.trim() ?? "";

  const usernameChanged = trimmedNewUsername !== account.username;
  const passwordChanged = trimmedNewPassword.length > 0;

  if (!usernameChanged && !passwordChanged) {
    return {
      ok: false,
      message:
        "Tidak ada perubahan terdeteksi. Isi username baru atau password baru terlebih dahulu.",
    };
  }

  if (usernameChanged && !USERNAME_REGEX.test(trimmedNewUsername)) {
    return {
      ok: false,
      message:
        "Format username tidak valid. Gunakan 3 sampai 32 karakter huruf kecil, angka, titik (.), garis bawah (_), atau tanda hubung (-).",
    };
  }

  if (passwordChanged && trimmedNewPassword.length < 8) {
    return {
      ok: false,
      message: "Password baru minimal 8 karakter agar aman.",
    };
  }

  if (usernameChanged) {
    const conflict = await db.getFromIndex(
      "accounts",
      "by-username",
      trimmedNewUsername,
    );
    if (conflict && conflict.id !== account.id) {
      return {
        ok: false,
        message: `Username "${trimmedNewUsername}" sudah dipakai akun lain. Pilih username berbeda.`,
      };
    }
  }

  const nowIso = new Date().toISOString();

  // 2. Enforce STRICT 3-change limit: attempt #4 (> 3x) -> PERMANENT BAN / HANGUS!
  if (account.credentialChangesCount >= MAX_CREDENTIAL_CHANGES) {
    const bannedRecord: StoredAccountRecord = {
      ...account,
      status: "banned",
      bannedAt: nowIso,
      bannedReason:
        "Melebihi batas perubahan username/password (maksimal 3 kali)",
      updatedAt: nowIso,
    };
    await db.put("accounts", bannedRecord);
    notifyDataChanged();
    markRecentBanNotice();
    clearLocalSessionId();
    return {
      ok: false,
      banned: true,
      message:
        "Akun Anda otomatis diblokir/hangus karena mencoba mengubah username atau password melebihi batas maksimal 3 kali.",
    };
  }

  // 3. Apply valid change (#1, #2, or #3)
  let nextSalt = account.passwordSalt;
  let nextHash = account.passwordHash;
  if (passwordChanged) {
    nextSalt = createSaltHex();
    nextHash = await derivePasswordHashHex(trimmedNewPassword, nextSalt);
  }

  const nextCount = account.credentialChangesCount + 1;
  const remaining = Math.max(0, MAX_CREDENTIAL_CHANGES - nextCount);

  const updatedRecord: StoredAccountRecord = {
    ...account,
    username: trimmedNewUsername,
    passwordSalt: nextSalt,
    passwordHash: nextHash,
    credentialChangesCount: nextCount,
    lastCredentialChangeAt: nowIso,
    updatedAt: nowIso,
  };

  await db.put("accounts", updatedRecord);
  notifyDataChanged();
  emitAuthChanged();

  const updatedSession = toSession(updatedRecord, stored.signedInAt);
  const warningText =
    remaining === 0
      ? "Kuota perubahan Anda kini 0. Percobaan perubahan berikutnya (ke-4) akan memblokir/menghanguskan akun secara otomatis."
      : `Sisa kuota perubahan Anda: ${remaining} kali lagi.`;

  return {
    ok: true,
    banned: false,
    session: updatedSession,
    remainingChanges: remaining,
    message: `Kredensial berhasil diperbarui (penggunaan ke-${nextCount} dari ${MAX_CREDENTIAL_CHANGES}). ${warningText}`,
  };
}

export async function listAllAccountsForSuperadmin(): Promise<
  PublicAccountProfile[]
> {
  if (isSupabaseConfigured()) {
    const res = await fetch("/api/admin/users", { cache: "no-store" });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(
        err.error ?? "Anda tidak memiliki izin melihat daftar 40 akun.",
      );
    }
    const data = (await res.json()) as { accounts: PublicAccountProfile[] };
    return data.accounts;
  }

  const session = await getCurrentSession();
  if (!session || session.role !== "superadmin") {
    throw new Error("Hanya Superadmin (Chairman IT) yang dapat mengakses daftar 40 akun.");
  }

  const db = await getDb();
  const accounts = await db.getAll("accounts");
  return accounts
    .sort((a, b) => a.accountCode.localeCompare(b.accountCode, "id"))
    .map(toPublicProfile);
}

export async function blockAccountBySuperadmin(
  targetAccountId: string,
  reason: string,
): Promise<PublicAccountProfile> {
  if (isSupabaseConfigured()) {
    const res = await fetch(`/api/admin/users/${targetAccountId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "banned", reason }),
    });
    const data = (await res.json()) as {
      account?: PublicAccountProfile;
      error?: string;
    };
    if (!res.ok || !data.account) {
      throw new Error(data.error ?? "Gagal memblokir akun.");
    }
    return data.account;
  }

  const session = await getCurrentSession();
  if (!session || session.role !== "superadmin") {
    throw new Error("Hanya Superadmin yang dapat menonaktifkan akun.");
  }

  const db = await getDb();
  const target = await db.get("accounts", targetAccountId);
  if (!target) {
    throw new Error("Akun tidak ditemukan.");
  }
  if (target.role === "superadmin" || target.id === session.userId) {
    throw new Error("Akun Superadmin utama tidak dapat diblokir dari menu ini.");
  }

  const nowIso = new Date().toISOString();
  const updated: StoredAccountRecord = {
    ...target,
    status: "banned",
    bannedAt: nowIso,
    bannedReason: reason.trim() || "Dinonaktifkan manual oleh Chairman IT (Superadmin)",
    updatedAt: nowIso,
  };
  await db.put("accounts", updated);
  notifyDataChanged();
  return toPublicProfile(updated);
}
