import { NextResponse } from "next/server";
import { MAX_CREDENTIAL_CHANGES } from "@/features/auth/provisioned-accounts";
import { normalizeUsername, type AuthSession } from "@/features/auth/types";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Backend Supabase belum dikonfigurasi di server." },
      { status: 503 },
    );
  }

  let body: { username?: string; password?: string };
  try {
    body = (await request.json()) as { username?: string; password?: string };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Permintaan login tidak valid." },
      { status: 400 },
    );
  }

  const username = normalizeUsername(body.username ?? "");
  const password = body.password ?? "";
  if (!username || !password) {
    return NextResponse.json(
      { ok: false, error: "Masukkan username dan password akun resmi Anda." },
      { status: 400 },
    );
  }

  const admin = createSupabaseAdminClient();
  const { data: profile, error: lookupError } = await admin
    .from("admin_profiles")
    .select("*")
    .ilike("username", username)
    .maybeSingle();

  if (lookupError || !profile) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Username atau password tidak sesuai. Portal ini hanya menerima 40 akun resmi SMENET UNTIRTA.",
      },
      { status: 401 },
    );
  }

  if (profile.status === "banned") {
    return NextResponse.json(
      {
        ok: false,
        banned: true,
        error: `Akun "${profile.username}" telah diblokir/hangus (${profile.banned_reason ?? "melebihi batas perubahan kredensial"}).`,
      },
      { status: 403 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { error: authError } = await supabase.auth.signInWithPassword({
    email: profile.auth_email,
    password,
  });

  if (authError) {
    return NextResponse.json(
      { ok: false, error: "Username atau password tidak sesuai." },
      { status: 401 },
    );
  }

  const session: AuthSession = {
    userId: profile.id,
    accountCode: profile.account_code,
    username: profile.username,
    displayName: profile.display_name,
    role: profile.role,
    status: profile.status,
    credentialChangesCount: profile.credential_changes_count,
    maxCredentialChanges: MAX_CREDENTIAL_CHANGES,
    signedInAt: new Date().toISOString(),
    backendMode: "supabase",
  };

  return NextResponse.json({ ok: true, session });
}
