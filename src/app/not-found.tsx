import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";

export default function NotFound() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 text-center space-y-4">
        <p className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
          404 · Halaman Tidak Ditemukan
        </p>
        <h1 className="font-heading text-3xl font-bold text-[var(--ink)]">
          Halaman tidak tersedia
        </h1>
        <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
          Alamat yang Anda buka tidak ditemukan pada platform SMENET UNTIRTA
          Student Chapter.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded bg-[var(--sme-blue)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
          >
            Kembali ke beranda
          </Link>
          <Link
            href="/events"
            className="inline-flex min-h-[44px] items-center justify-center rounded border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
          >
            Lihat kegiatan
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
