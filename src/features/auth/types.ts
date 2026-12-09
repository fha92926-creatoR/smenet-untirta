export type AccountRole = "superadmin" | "admin" | "staff";
export type AccountStatus = "active" | "banned";

export const USERNAME_REGEX = /^[a-z0-9._-]{3,32}$/;

export interface StoredAccountRecord {
  id: string;
  accountCode: string;
  authEmail: string;
  username: string;
  displayName: string;
  role: AccountRole;
  status: AccountStatus;
  credentialChangesCount: number;
  lastCredentialChangeAt: string | null;
  bannedAt: string | null;
  bannedReason: string | null;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicAccountProfile {
  id: string;
  accountCode: string;
  username: string;
  displayName: string;
  role: AccountRole;
  status: AccountStatus;
  credentialChangesCount: number;
  maxCredentialChanges: number;
  lastCredentialChangeAt: string | null;
  bannedAt: string | null;
  bannedReason: string | null;
}

export interface AuthSession {
  userId: string;
  accountCode: string;
  username: string;
  displayName: string;
  role: AccountRole;
  status: AccountStatus;
  credentialChangesCount: number;
  maxCredentialChanges: number;
  signedInAt: string;
  backendMode: "local" | "supabase";
}

export function canPublishOrDelete(role: AccountRole): boolean {
  return role === "superadmin" || role === "admin";
}

export function isSuperadminRole(role: AccountRole): boolean {
  return role === "superadmin";
}

export function getRoleDisplayLabel(role: AccountRole): string {
  switch (role) {
    case "superadmin":
      return "Superadmin (Chairman IT)";
    case "admin":
      return "Admin Pengurus";
    case "staff":
      return "Staff Biasa";
  }
}

export function getRoleShortLabel(role: AccountRole): string {
  switch (role) {
    case "superadmin":
      return "Superadmin";
    case "admin":
      return "Admin";
    case "staff":
      return "Staff";
  }
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}
