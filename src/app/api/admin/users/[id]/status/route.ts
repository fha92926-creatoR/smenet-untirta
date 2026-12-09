import { NextResponse } from "next/server";
import { MAX_CREDENTIAL_CHANGES } from "@/features/auth/provisioned-accounts";
import type { PublicAccountProfile } from "@/features/auth/types";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json(
      { error: "Backend Supabase belum dikonfigurasi." },
      { status: 503 },
    );
  }

  const { id: targetId } = await context.params;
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
      { error: "Hanya Superadmin yang berwenang memblokir akun." },
      { status: 403 },
    );
  }

  const { data: target } = await admin
    .from("admin_profiles")
    .select("*")
    .eq("id", targetId)
    .maybeSingle();

  if (!target) {
    return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
  }

  if (target.role === "superadmin" || target.id === user.id) {
    return NextResponse.json(
      { error: "Akun Superadmin utama tidak dapat diblokir dari menu ini." },
      { status: 400 },
    );
  }

  let body: { reason?: string };
  try {
    body = (await request.json()) as { reason?: string };
  } catch {
    body = {};
  }

  const nowIso = new Date().toISOString();
  const reason =
    body.reason?.trim() || "Dinonaktifkan manual oleh Chairman IT (Superadmin)";

  const { data: updated, error } = await admin
    .from("admin_profiles")
    .update({
      status: "banned",
      banned_at: nowIso,
      banned_reason: reason,
      updated_at: nowIso,
    })
    .eq("id", targetId)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: "Gagal memperbarui status akun." },
      { status: 500 },
    );
  }

  await admin.auth.admin.updateUserById(targetId, { ban_duration: "876000h" });

  const account: PublicAccountProfile = {
    id: updated.id,
    accountCode: updated.account_code,
    username: updated.username,
    displayName: updated.display_name,
    role: updated.role,
    status: updated.status,
    credentialChangesCount: updated.credential_changes_count,
    maxCredentialChanges: MAX_CREDENTIAL_CHANGES,
    lastCredentialChangeAt: updated.last_credential_change_at,
    bannedAt: updated.banned_at,
    bannedReason: updated.banned_reason,
  };

  return NextResponse.json({ account });
}
