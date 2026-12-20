import { ArrowLeft, Info } from "lucide-react";
import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";

export default function AboutHistoryPage() {
  return (
    <PublicShell>
      <section className="border-b border-[var(--border-hairline)] bg-[var(--paper)]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sme-blue)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke profil chapter</span>
          </Link>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]">
            Tentang · Sejarah &amp; Afiliasi
          </p>
          <h1 className="mt-1.5 page-title text-[var(--ink)]">
            Sejarah Chapter dan Hubungan dengan SME
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
        <div className="rounded border border-[var(--sme-blue-border)] bg-[var(--sme-blue-soft)] p-5 flex items-start gap-3">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sme-blue)]"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm text-[var(--ink)]">
            <p className="font-semibold text-[var(--sme-blue-dark)]">
              Pemutakhiran Arsip Sejarah Chapter
            </p>
            <p className="leading-relaxed text-[var(--ink)]">
              Kronologi pendirian, tanggal pengesahan resmi, serta catatan
              tonggak sejarah SMENET UNTIRTA Student Chapter diperbarui secara
              berkala merujuk pada dokumen arsip resmi pengurus.
            </p>
          </div>
        </div>

        <section className="space-y-4 text-base font-normal leading-[1.6] text-[var(--ink)]">
          <h2 className="section-title text-[var(--ink)]">
            Afiliasi dengan Society for Mining, Metallurgy &amp; Exploration (SME)
          </h2>
          <p>
            SMENET UNTIRTA Student Chapter merupakan cabang kemahasiswaan di
            Universitas Sultan Ageng Tirtayasa yang terhubung dengan Society for
            Mining, Metallurgy &amp; Exploration (SME). Sebagai student chapter,
            kegiatan chapter berfokus pada pengembangan kompetensi akademik,
            etika profesi, dan pertukaran pengetahuan teknis bagi mahasiswa.
          </p>
          <p>
            Di tingkat kampus, chapter menjadi jembatan antara pembelajaran ruang
            kelas di Fakultas Teknik UNTIRTA dengan perkembangan teknologi
            pengolahan mineral, metalurgi ekstraktif, keselamatan kerja, dan
            eksplorasi sumber daya.
          </p>
        </section>

        <section className="space-y-4 border-t border-[var(--border-hairline)] pt-8 text-base font-normal leading-[1.6] text-[var(--ink)]">
          <h2 className="section-title text-[var(--ink)]">
            Kesinambungan Regenerasi dan Dokumentasi
          </h2>
          <p>
            Salah satu tantangan utama organisasi mahasiswa adalah menjaga arsip
            kegiatan, materi kuliah tamu, serta susunan kepengurusan aktif agar
            tetap mudah diakses. Platform digital ini dirancang untuk merapikan
            pencatatan agenda, tulisan teknis, dan bagan kepengurusan aktif
            secara terstruktur.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/about/organization"
              className="inline-flex min-h-[44px] items-center rounded border border-[var(--ink)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
            >
              Lihat struktur organisasi
            </Link>
            <Link
              href="/people"
              className="inline-flex min-h-[44px] items-center rounded border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
            >
              Lihat pengurus Periode 2026/2027
            </Link>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
