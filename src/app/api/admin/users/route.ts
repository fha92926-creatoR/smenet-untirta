import { NextResponse } from "next/server";
import { MAX_CREDENTIAL_CHANGES } from "@/features/auth/provisioned-accounts";
import type { PublicAccountProfile } from "@/features/auth/types";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export async function GET() {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json(
      { error: "Backend Supabase belum dikonfigurasi." },
      { status: 503 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  const { data: caller } = await admin
    .from("admin_profiles")
    .select("role, status")
    .eq("id", user.id)
    .maybeSingle();

  if (!caller || caller.status !== "active" || caller.role !== "superadmin") {
    return NextResponse.json(
      { error: "Hanya Superadmin (Chairman IT) yang berwenang mengakses daftar 40 akun." },
      { status: 403 },
    );
  }

  const { data: rows, error } = await admin
    .from("admin_profiles")
    .select("*")
    .order("account_code", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: "Gagal memuat daftar akun." },
      { status: 500 },
    );
  }

  const accounts: PublicAccountProfile[] = (rows ?? []).map((row) => ({
    id: row.id,
    accountCode: row.account_code,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    status: row.status,
    credentialChangesCount: row.credential_changes_count,
    maxCredentialChanges: MAX_CREDENTIAL_CHANGES,
    lastCredentialChangeAt: row.last_credential_change_at,
    bannedAt: row.banned_at,
    bannedReason: row.banned_reason,
  }));

  return NextResponse.json({ accounts });
}
