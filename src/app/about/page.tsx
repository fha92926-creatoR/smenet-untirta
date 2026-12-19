import { ArrowRight, Compass, Layers, Users } from "lucide-react";
import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";

export default function AboutPage() {
  return (
    <PublicShell>
      <section className="border-b border-[var(--border-hairline)] bg-[var(--paper)]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]">
            Tentang Chapter
          </p>
          <h1 className="mt-1.5 page-title text-[var(--ink)]">
            SMENET UNTIRTA Student Chapter
          </h1>
          <p className="mt-3 max-w-3xl text-base font-normal leading-[1.6] text-[var(--ink-secondary)] sm:text-lg">
            Organisasi mahasiswa di lingkungan Universitas Sultan Ageng Tirtayasa
            yang berafiliasi dengan Society for Mining, Metallurgy &amp;
            Exploration (SME) untuk memperkuat wawasan keilmuan pertambangan,
            metalurgi, dan eksplorasi.
          </p>

          {/* Sub-navigation within Tentang */}
          <nav aria-label="Subnavigasi Tentang" className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/about"
              aria-current="page"
              className="rounded border border-[var(--sme-blue)] bg-[var(--sme-blue)] px-3.5 py-2 text-sm font-semibold text-white"
            >
              Profil Umum
            </Link>
            <Link
              href="/about/history"
              className="rounded border border-[var(--border-strong)] bg-white px-3.5 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
            >
              Sejarah &amp; Afiliasi SME
            </Link>
            <Link
              href="/about/organization"
              className="rounded border border-[var(--border-strong)] bg-white px-3.5 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
            >
              Struktur Organisasi
            </Link>
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-12">
        <section className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-7 space-y-4 text-base font-normal leading-[1.6] text-[var(--ink)]">
            <h2 className="section-title text-[var(--ink)]">
              Fokus Keilmuan dan Kegiatan Mahasiswa
            </h2>
            <p>
              SMENET UNTIRTA Student Chapter hadir sebagai ruang kolaborasi
              akademik mahasiswa untuk mendalami topik pengolahan mineral,
              metalurgi ekstraktif, metalurgi fisik, keselamatan operasi
              industri, hingga pengenalan praktik eksplorasi sumber daya.
            </p>
            <p>
              Melalui kuliah tamu, workshop laboratorium, kunjungan lapangan, dan
              publikasi catatan teknis, chapter mendorong mahasiswa menjembatani
              teori perkuliahan dengan persoalan nyata di dunia industri maupun
              penelitian.
            </p>
            <p>
              Keterhubungan dengan jaringan global Society for Mining, Metallurgy
              &amp; Exploration (SME) membuka ruang pembelajaran lintas chapter
              dan memperkaya referensi standar keprofesian di bidang sumber daya
              mineral dan metalurgi.
            </p>
          </div>

          <aside className="md:col-span-5 rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)] p-6 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink)]">
              Tiga Bidang Utama
            </h2>
            <ul className="space-y-3 text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
              <li className="border-b border-[var(--border-hairline)] pb-3">
                <strong className="block text-[var(--ink)]">Pertambangan</strong>
                Pemahaman dasar operasi tambang, pengelolaan sumber daya, dan
                keselamatan kerja lapangan.
              </li>
              <li className="border-b border-[var(--border-hairline)] pb-3">
                <strong className="block text-[var(--ink)]">Metalurgi</strong>
                Pengolahan mineral, ekstraksi pirometalurgi dan hidrometalurgi,
                serta analisis sifat material logam.
              </li>
              <li>
                <strong className="block text-[var(--ink)]">Eksplorasi</strong>
                Pengenalan karakterisasi endapan mineral, sampling geologi, dan
                kajian pemodelan cadangan.
              </li>
            </ul>
          </aside>
        </section>

        <section
          aria-label="Halaman terkait profil"
          className="grid gap-5 border-t border-[var(--border-hairline)] pt-8 md:grid-cols-3"
        >
          <div className="space-y-2 border-l-2 border-[var(--sme-blue)] pl-4">
            <Compass className="h-5 w-5 text-[var(--sme-blue)]" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-[var(--ink)]">
              Sejarah &amp; Afiliasi
            </h3>
            <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
              Penjelasan posisi chapter dalam ekosistem SME dan catatan mengenai
              verifikasi kronologi pendirian.
            </p>
            <Link
              href="/about/history"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--sme-blue)] hover:underline"
            >
              <span>Baca selengkapnya</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-2 border-l-2 border-[var(--sme-green)] pl-4">
            <Layers className="h-5 w-5 text-[var(--sme-green)]" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-[var(--ink)]">
              Struktur Organisasi
            </h3>
            <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
              Pembagian peran Badan Pengurus Harian dan divisi pelaksana program
              kerja SMENET UNTIRTA.
            </p>
            <Link
              href="/about/organization"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--sme-blue)] hover:underline"
            >
              <span>Lihat struktur</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-2 border-l-2 border-[var(--ink)] pl-4">
            <Users className="h-5 w-5 text-[var(--ink)]" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-[var(--ink)]">
              Daftar Pengurus
            </h3>
            <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
              Telusuri bagan alir kepengurusan aktif Periode 2026/2027 beserta
              foto dan peran tiap jabatan.
            </p>
            <Link
              href="/people"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--sme-blue)] hover:underline"
            >
              <span>Buka halaman pengurus</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
