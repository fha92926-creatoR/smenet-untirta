# SMENET Digital Platform (Prototipe Interaktif P0)

Prototipe lokal aplikasi web **SMENET UNTIRTA Student Chapter** (Society for Mining, Metallurgy & Exploration, Universitas Sultan Ageng Tirtayasa) untuk demo pengurus pada desktop maupun ponsel.

## Menjalankan Aplikasi Secara Lokal

Pastikan Node.js terpasang, lalu jalankan perintah berikut di folder `smenet-prototype`:

```bash
npm install
npm run dev
```

Pada Windows PowerShell dengan kebijakan eksekusi skrip terbatas, gunakan `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

Aplikasi dapat dibuka di `http://localhost:3000`.

### Rute Utama

- **Publik:** `/`, `/about`, `/about/history`, `/about/organization`, `/people`, `/events`, `/events/[slug]`, `/publications`, `/publications/[slug]`, `/partnerships`, `/contact`
- **Admin Demo:** `/admin/login`, `/admin/dashboard`, `/admin/events`, `/admin/publications`, `/admin/media`

## Arsitektur Modul

- `src/lib/demo-clock.ts` : Waktu acuan demo tetap (`8 Desember 2026 pukul 10.00 WIB`), format tanggal WIB, dan utilitas slug.
- `src/lib/db.ts` & `src/lib/seed-data.ts` : Penyimpanan lokal IndexedDB (`idb`) dan penyemaian data contoh sekali saat penyimpanan masih kosong.
- `src/features/events/` : Tipe `Event`, aturan urutan agenda/tenggat/status, validasi Zod draf vs terbit, dan operasi CRUD.
- `src/features/publications/` : Tipe `Publication`, validasi Zod draf vs terbit, dan operasi CRUD.
- `src/features/media/` : Tipe `MediaAsset`, validasi tipe (JPEG/PNG/WebP) dan batas ukuran (2 MB), serta penyimpanan lokal.
- `src/features/people/` : Tipe `Person`, `Department`, `Period`, `Assignment`, dan pemetaan penugasan lintas periode.
- `src/features/auth/` : Sesi persona mode demo di `localStorage` (hanya simulasi lokal, bukan keamanan produksi).

## Batasan Demo Lokal & Pekerjaan Produksi Lanjutan

Prototipe ini menyimpan seluruh perubahan konten dan unggahan gambar secara lokal pada browser dan origin yang sama tanpa akun layanan eksternal. Sebelum digunakan untuk data anggota atau peserta sungguhan:

1. **Supabase Auth & Peran Server**: Ganti mode demo browser dengan autentikasi server dan peran (`superadmin`, `admin`, `editor`).
2. **PostgreSQL, Migrasi & RLS**: Pindahkan operasi `src/features/*` dari IndexedDB ke tabel PostgreSQL dengan migrasi terversi dan kebijakan Row Level Security (RLS) teruji (draf hanya dapat diakses pengurus berwenang).
3. **Supabase Storage**: Pindahkan penyimpanan unggahan gambar ke bucket terkelola dengan validasi server dan transformasi gambar.
4. **Deployment Netlify**: Hubungkan repositori GitHub ke Netlify, atur variabel lingkungan produksi, domain/subdomain chapter, dan jadwal backup/serah terima Divisi IT.
