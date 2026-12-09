/**
 * Seed exact 40 fixed accounts (1 Superadmin, 4 Admin, 35 Staff) into Supabase Auth & public.admin_profiles.
 *
 * Prasyarat:
 * 1. Jalankan migrasi supabase/migrations/001_initial_schema.sql di SQL Editor Supabase.
 * 2. Matikan "Allow new users to sign up" di Supabase Dashboard -> Authentication -> Providers -> Email.
 * 3. Isi .env.local dengan NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY.
 * 4. Jalankan sekali: node --env-file=.env.local supabase/seed-40-users.mjs
 * 5. Setelah berhasil, hapus folder .secrets/ agar password plaintext tidak tersisa di disk proyek.
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    "Gagal: NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi di .env.local.",
  );
  process.exit(1);
}

const CANDIDATE_PATHS = [
  path.resolve(process.cwd(), ".secrets", "accounts-provision.json"),
  path.resolve(process.cwd(), "..", ".smenet-secrets", "accounts-provision.json"),
];
const SECRETS_PATH = CANDIDATE_PATHS.find((p) => fs.existsSync(p));

if (!SECRETS_PATH) {
  console.error(
    `Berkas accounts-provision.json tidak ditemukan di:\n- ${CANDIDATE_PATHS.join("\n- ")}`,
  );
  process.exit(1);
}

const payload = JSON.parse(fs.readFileSync(SECRETS_PATH, "utf8"));
const accounts = payload.accounts;

if (!Array.isArray(accounts) || accounts.length !== 40) {
  console.error(
    `Jumlah akun harus tepat 40, ditemukan ${Array.isArray(accounts) ? accounts.length : 0}.`,
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function listAllAuthUsers() {
  const map = new Map();
  let page = 1;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (error) throw error;
    for (const user of data.users) {
      if (user.email) {
        map.set(user.email.toLowerCase(), user);
      }
    }
    if (data.users.length < 200) break;
    page += 1;
  }
  return map;
}

async function main() {
  const existingUsers = await listAllAuthUsers();
  let created = 0;
  let skipped = 0;

  for (const acc of accounts) {
    const emailKey = acc.authEmail.toLowerCase();
    let userId = existingUsers.get(emailKey)?.id;

    if (!userId) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: acc.authEmail,
        password: acc.password,
        email_confirm: true,
        app_metadata: {
          role: acc.role,
          account_code: acc.accountCode,
        },
      });
      if (error || !data.user) {
        throw new Error(
          `Gagal membuat user Auth ${acc.username}: ${error?.message ?? "unknown"}`,
        );
      }
      userId = data.user.id;
      created += 1;
    } else {
      skipped += 1;
    }

    const { error: profileError } = await supabase
      .from("admin_profiles")
      .upsert(
        {
          id: userId,
          account_code: acc.accountCode,
          auth_email: acc.authEmail,
          username: acc.username.toLowerCase(),
          display_name: acc.displayName,
          role: acc.role,
          status: "active",
        },
        { onConflict: "id", ignoreDuplicates: true },
      );

    if (profileError) {
      throw new Error(
        `Gagal menyimpan profil ${acc.username}: ${profileError.message}`,
      );
    }
  }

  console.log(
    `Selesai! Akun baru dibuat: ${created}, sudah ada sebelumnya: ${skipped}, total akun tetap: 40.`,
  );
  console.log(
    "Keamanan: Anda sekarang dapat menghapus folder .secrets/ dan menyimpan file PDF kredensial di lokasi aman.",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
