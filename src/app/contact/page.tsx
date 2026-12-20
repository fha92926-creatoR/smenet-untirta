import { ArrowUpRight, Info, MapPin } from "lucide-react";
import Link from "next/link";
import { OFFICIAL_INSTAGRAM_URL, PublicShell } from "@/components/PublicShell";

export default function ContactPage() {
  return (
    <PublicShell>
      <section className="border-b border-[var(--border-hairline)] bg-[var(--paper)]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]">
            Kontak Chapter
          </p>
          <h1 className="mt-1.5 page-title text-[var(--ink)]">
            Hubungi SMENET UNTIRTA Student Chapter
          </h1>
          <p className="mt-2.5 max-w-2xl text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
            Informasi kanal resmi untuk pertanyaan kegiatan mahasiswa, informasi
            OPREC, maupun koordinasi kemitraan.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-6 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]">
              Kanal Resmi Terverifikasi
            </p>
            <h2 className="section-title text-[var(--ink)]">
              Instagram SMENET UNTIRTA
            </h2>
            <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
              Kanal informasi dan pesan langsung resmi yang saat ini aktif
              digunakan pengurus chapter untuk pengumuman kegiatan dan komunikasi
              awal.
            </p>
            <div className="pt-2">
              <a
                href={OFFICIAL_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded bg-[var(--sme-blue)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
              >
                <span>Buka @smenet.untirtasc</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <p className="break-all text-xs text-[var(--ink-muted)]">
              {OFFICIAL_INSTAGRAM_URL}
            </p>
          </section>

          <section className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-6 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-green)]">
              Lingkungan Kampus
            </p>
            <h2 className="section-title text-[var(--ink)]">
              Fakultas Teknik UNTIRTA
            </h2>
            <div className="flex items-start gap-2.5 text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
              <MapPin
                className="mt-1 h-4 w-4 shrink-0 text-[var(--sme-blue)]"
                aria-hidden="true"
              />
              <p>
                Universitas Sultan Ageng Tirtayasa (UNTIRTA), Kampus Fakultas
                Teknik, Cilegon, Banten.
              </p>
            </div>
            <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
              Untuk usulan kolaborasi pembicara atau kunjungan lapangan, silakan
              tinjau halaman{" "}
              <Link
                href="/partnerships"
                className="font-semibold text-[var(--sme-blue)] hover:underline"
              >
                Kemitraan
              </Link>
              .
            </p>
          </section>
        </div>

        <aside className="rounded border border-[var(--sme-blue-border)] bg-[var(--sme-blue-soft)] p-5 flex items-start gap-3">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sme-blue)]"
            aria-hidden="true"
          />
          <div className="space-y-1 text-base text-[var(--ink)]">
            <p className="text-sm font-semibold text-[var(--sme-blue-dark)]">
              Koordinasi Resmi &amp; Tindak Lanjut Pesan
            </p>
            <p className="text-base font-normal leading-[1.6] text-[var(--ink)]">
              Seluruh pertanyaan kegiatan mahasiswa, informasi keanggotaan,
              serta usulan kemitraan dipusatkan melalui kanal resmi Instagram{" "}
              <strong className="text-[var(--ink)]">@smenet.untirtasc</strong> agar
              terpantau dan ditindaklanjuti langsung oleh pengurus aktif Periode
              2026/2027.
            </p>
          </div>
        </aside>
      </div>
    </PublicShell>
  );
}
