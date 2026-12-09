import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { MAX_CREDENTIAL_CHANGES } from "@/features/auth/provisioned-accounts";
import {
  normalizeUsername,
  USERNAME_REGEX,
  type AuthSession,
} from "@/features/auth/types";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json(
      { ok: false, message: "Backend Supabase belum dikonfigurasi." },
      { status: 503 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json(
      { ok: false, message: "Sesi login telah berakhir. Silakan masuk kembali." },
      { status: 401 },
    );
  }

  let body: {
    currentPassword?: string;
    newUsername?: string;
    newPassword?: string;
  };
  try {
    body = (await request.json()) as {
      currentPassword?: string;
      newUsername?: string;
      newPassword?: string;
    };
  } catch {
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 },
    );
  }

  const admin = createSupabaseAdminClient();
  const { data: profile, error: profileErr } = await admin
    .from("admin_profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileErr || !profile) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { ok: false, message: "Profil akun tidak ditemukan." },
      { status: 404 },
    );
  }

  if (profile.status === "banned") {
    await supabase.auth.signOut();
    return NextResponse.json(
      {
        ok: false,
        banned: true,
        message: "Akun Anda berstatus diblokir/hangus dan tidak dapat digunakan.",
      },
      { status: 403 },
    );
  }

  const currentPassword = body.currentPassword ?? "";
  if (!currentPassword) {
    return NextResponse.json(
      { ok: false, message: "Masukkan password saat ini untuk verifikasi." },
      { status: 400 },
    );
  }

  // Re-verify current password via isolated client (without polluting cookies)
  const verifier = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
  const { error: verifyError } = await verifier.auth.signInWithPassword({
    email: profile.auth_email,
    password: currentPassword,
  });

  if (verifyError) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Password saat ini tidak sesuai. Kuota perubahan Anda tidak berkurang.",
      },
      { status: 401 },
    );
  }

  const nextUsername =
    body.newUsername !== undefined
      ? normalizeUsername(body.newUsername)
      : profile.username;
  const nextPassword = body.newPassword?.trim() ?? "";

  const usernameChanged = nextUsername !== profile.username;
  const passwordChanged = nextPassword.length > 0;

  if (!usernameChanged && !passwordChanged) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Tidak ada perubahan terdeteksi. Isi username baru atau password baru.",
      },
      { status: 400 },
    );
  }

  if (usernameChanged && !USERNAME_REGEX.test(nextUsername)) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Format username tidak valid. Gunakan 3 sampai 32 karakter huruf kecil, angka, titik (.), garis bawah (_), atau tanda hubung (-).",
      },
      { status: 400 },
    );
  }

  if (passwordChanged && nextPassword.length < 8) {
    return NextResponse.json(
      { ok: false, message: "Password baru minimal 8 karakter." },
      { status: 400 },
    );
  }

  if (usernameChanged) {
    const { data: conflict } = await admin
      .from("admin_profiles")
      .select("id")
      .ilike("username", nextUsername)
      .neq("id", profile.id)
      .maybeSingle();

    if (conflict) {
      return NextResponse.json(
        {
          ok: false,
          message: `Username "${nextUsername}" sudah digunakan akun lain.`,
        },
        { status: 409 },
      );
    }
  }

  const nowIso = new Date().toISOString();

  // STRICT 3-change limit: attempt #4 (> 3x) -> AUTO-BAN / HANGUS
  if (profile.credential_changes_count >= MAX_CREDENTIAL_CHANGES) {
    await admin
      .from("admin_profiles")
      .update({
        status: "banned",
        banned_at: nowIso,
        banned_reason:
          "Melebihi batas perubahan username/password (maksimal 3 kali)",
        updated_at: nowIso,
      })
      .eq("id", profile.id);

    await admin.auth.admin.updateUserById(profile.id, {
      ban_duration: "876000h",
    });
    await supabase.auth.signOut();

    return NextResponse.json(
      {
        ok: false,
        banned: true,
        message:
          "Akun Anda otomatis diblokir/hangus karena mencoba mengubah username atau password melebihi batas maksimal 3 kali.",
      },
      { status: 403 },
    );
  }

  if (passwordChanged) {
    const { error: pwErr } = await admin.auth.admin.updateUserById(profile.id, {
      password: nextPassword,
    });
    if (pwErr) {
      return NextResponse.json(
        { ok: false, message: `Gagal memperbarui password: ${pwErr.message}` },
        { status: 500 },
      );
    }
  }

  const nextCount = profile.credential_changes_count + 1;
  const remaining = Math.max(0, MAX_CREDENTIAL_CHANGES - nextCount);

  const { data: updated, error: updateErr } = await admin
    .from("admin_profiles")
    .update({
      username: nextUsername,
      credential_changes_count: nextCount,
      last_credential_change_at: nowIso,
      updated_at: nowIso,
    })
    .eq("id", profile.id)
    .select("*")
    .single();

  if (updateErr || !updated) {
    return NextResponse.json(
      { ok: false, message: "Gagal menyimpan perubahan kredensial." },
      { status: 500 },
    );
  }

  const session: AuthSession = {
    userId: updated.id,
    accountCode: updated.account_code,
    username: updated.username,
    displayName: updated.display_name,
    role: updated.role,
    status: updated.status,
    credentialChangesCount: updated.credential_changes_count,
    maxCredentialChanges: MAX_CREDENTIAL_CHANGES,
    signedInAt: new Date().toISOString(),
    backendMode: "supabase",
  };

  const warningText =
    remaining === 0
      ? "Kuota perubahan Anda kini 0. Percobaan perubahan berikutnya (ke-4) akan memblokir/menghanguskan akun secara otomatis."
      : `Sisa kuota perubahan Anda: ${remaining} kali lagi.`;

  return NextResponse.json({
    ok: true,
    banned: false,
    session,
    remainingChanges: remaining,
    message: `Kredensial berhasil diperbarui (penggunaan ke-${nextCount} dari ${MAX_CREDENTIAL_CHANGES}). ${warningText}`,
  });
}
