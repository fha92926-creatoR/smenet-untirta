import { ArrowLeft, Info } from "lucide-react";
import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";

export default function AboutHistoryPage() {
  return (
    <PublicShell>
      <section className="border-b border-[#DDD9D0] bg-[#FAF9F6]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006AA6] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke profil chapter</span>
          </Link>
          <p className="mt-4 font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6]">
            Tentang · Sejarah &amp; Afiliasi
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold text-[#1A232B] sm:text-4xl">
            Sejarah Chapter dan Hubungan dengan SME
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
        <div className="rounded border border-[#BCDCEE] bg-[#EAF4FA] p-5 flex items-start gap-3">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-[#006AA6]"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm text-[#1A232B]">
            <p className="font-semibold text-[#005282]">
              Catatan kelengkapan arsip pada prototipe
            </p>
            <p className="leading-relaxed text-[#2E3A44]">
              Kronologi resmi, tanggal pengesahan, serta daftar pendiri chapter
              akan diisi langsung dari dokumen arsip pengurus sebelum rilis
              produksi. Halaman ini sengaja tidak mencantumkan tahun pendirian
              maupun angka capaian rekaan.
            </p>
          </div>
        </div>

        <section className="space-y-4 text-base leading-relaxed text-[#2E3A44]">
          <h2 className="font-heading text-2xl font-bold text-[#1A232B]">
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

        <section className="space-y-4 border-t border-[#DDD9D0] pt-8 text-base leading-relaxed text-[#2E3A44]">
          <h2 className="font-heading text-2xl font-bold text-[#1A232B]">
            Kesinambungan Regenerasi dan Dokumentasi
          </h2>
          <p>
            Salah satu tantangan utama organisasi mahasiswa adalah menjaga arsip
            kegiatan, materi kuliah tamu, serta susunan kepengurusan agar tetap
            mudah diakses saat terjadi pergantian periode. Platform digital ini
            dirancang untuk merapikan pencatatan agenda, tulisan teknis, dan
            riwayat penugasan pengurus antar periode secara terstruktur.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/about/organization"
              className="inline-flex min-h-[44px] items-center rounded border border-[#1A232B] px-4 py-2 text-sm font-semibold text-[#1A232B] hover:bg-[#1A232B] hover:text-white"
            >
              Lihat struktur organisasi
            </Link>
            <Link
              href="/people"
              className="inline-flex min-h-[44px] items-center rounded border border-[#C8C3B8] bg-white px-4 py-2 text-sm font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
            >
              Lihat pengurus lintas periode
            </Link>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
