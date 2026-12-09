# Panduan Menghubungkan Supabase & Netlify (Chairman Divisi IT)

Aplikasi SMENET Digital Platform dirancang **dual-mode**:
- **Tanpa variabel Supabase (sekarang):** Berjalan penuh secara lokal menggunakan IndexedDB dengan 40 akun tetap terhash (`PBKDF2-SHA256`), aturan perubahan maksimal 3x -> auto-ban, dan pembagian peran (`superadmin`, `admin`, `staff`).
- **Setelah variabel Supabase diisi:** Otomatis beralih menggunakan Supabase Auth (sesi cookie server `@supabase/ssr`), PostgreSQL + RLS, dan Supabase Storage (`smenet-media`).

---

## Bagian 1: Menyiapkan Supabase

1. Buat proyek baru di [Supabase Dashboard](https://supabase.com/dashboard).
2. Buka **SQL Editor**, jalankan secara berurutan `supabase/migrations/001_initial_schema.sql` lalu `supabase/migrations/002_org_chart_nodes.sql`.
   - Migrasi ini membuat seluruh tabel (termasuk `org_chart_nodes` untuk diagram alir struktur yang dapat disunting Admin & Superadmin), mengaktifkan RLS pada semua tabel, membuat bucket `smenet-media` (maksimal 2 MB, JPEG/PNG/WebP), dan memasang trigger `enforce_max_40_accounts` yang mengunci kapasitas tetap **40 akun**.
3. **Matikan pendaftaran publik:**
   - Buka **Authentication -> Providers -> Email**.
   - Matikan **Allow new users to sign up** (agar tidak ada akun ke-41 yang bisa mendaftar sendiri).
4. Salin kredensial proyek dari **Project Settings -> API**:
   - `Project URL` -> `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role secret key` -> `SUPABASE_SERVICE_ROLE_KEY` *(hanya untuk server!)*
5. Buat berkas `.env.local` di folder `smenet-prototype` mengikuti `.env.example`, lalu jalankan skrip pengisian 40 akun sekali saja:

```powershell
cd C:\Magang\smenet-prototype
node --env-file=.env.local supabase/seed-40-users.mjs
```

6. Skrip akan membuat tepat **40 akun** (1 Superadmin `chairman.it`, 4 Admin `admin.01` sampai `admin.04`, 35 Staff `staff.01` sampai `staff.35`) dengan password awal yang **persis sama** seperti pada dokumen `C:\Magang\Kredensial_40_Akun_SMENET_UNTIRTA.pdf`.
7. Setelah seeding berhasil, **hapus folder `.secrets/`** di `smenet-prototype` agar tidak ada file password plaintext tersisa di komputer pengembangan.

---

## Bagian 2: Deploy ke Netlify

1. Push folder `smenet-prototype` ke repositori GitHub resmi Divisi IT SMENET UNTIRTA (berkas `.env.local`, `.secrets/`, dan `*.pdf` sudah otomatis diabaikan oleh `.gitignore`).
2. Di Netlify Dashboard, pilih **Add new site -> Import an existing project** dan pilih repositori tersebut.
3. Netlify otomatis membaca `netlify.toml` (`npm run build`, publish `.next`, OpenNext adapter).
4. Buka **Project configuration -> Environment variables**, tambahkan 3 variabel:
   - `NEXT_PUBLIC_SUPABASE_URL` (scope: Builds + Functions)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (scope: Builds + Functions)
   - `SUPABASE_SERVICE_ROLE_KEY` (**centang "Contains secret values"**, scope: Builds + Functions)
5. Klik **Trigger deploy -> Clear cache and deploy site** (setiap perubahan environment variable di Netlify memerlukan build ulang).

---

## Catatan Darurat Superadmin (Jika Terjadi Salah Ban)

Secara default, akun yang mencoba mengubah username/password lebih dari 3 kali akan otomatis berstatus `banned` (hangus) di database sekaligus diblokir di Supabase Auth. Jika dalam keadaan darurat Chairman IT perlu memulihkan akun secara manual lewat **Supabase SQL Editor**:

```sql
-- 1. Pulihkan status profil dan reset kuota perubahan
update public.admin_profiles
set status = 'active',
    credential_changes_count = 0,
    banned_at = null,
    banned_reason = null,
    updated_at = now()
where account_code = 'SMN-05';

-- 2. Hapus status ban pada Supabase Auth (ganti UUID sesuai id profil di atas)
-- atau lakukan via Dashboard -> Authentication -> Users -> Unban user.
```
