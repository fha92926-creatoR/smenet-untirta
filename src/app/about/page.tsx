import { ArrowRight, Compass, Layers, Users } from "lucide-react";
import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";

export default function AboutPage() {
  return (
    <PublicShell>
      <section className="border-b border-[#DDD9D0] bg-[#FAF9F6]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6]">
            Tentang Chapter
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold text-[#1A232B] sm:text-4xl">
            SMENET UNTIRTA Student Chapter
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#42505C] sm:text-lg">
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
              className="rounded border border-[#006AA6] bg-[#006AA6] px-3.5 py-2 text-sm font-semibold text-white"
            >
              Profil Umum
            </Link>
            <Link
              href="/about/history"
              className="rounded border border-[#C8C3B8] bg-white px-3.5 py-2 text-sm font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
            >
              Sejarah &amp; Afiliasi SME
            </Link>
            <Link
              href="/about/organization"
              className="rounded border border-[#C8C3B8] bg-white px-3.5 py-2 text-sm font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
            >
              Struktur Organisasi
            </Link>
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-12">
        <section className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-7 space-y-4 text-base leading-relaxed text-[#2E3A44]">
            <h2 className="font-heading text-2xl font-bold text-[#1A232B]">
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

          <aside className="md:col-span-5 rounded border border-[#DDD9D0] bg-[#F3F1EB] p-6 space-y-4">
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-[#1A232B]">
              Tiga Bidang Utama
            </h2>
            <ul className="space-y-3 text-sm leading-relaxed text-[#42505C]">
              <li className="border-b border-[#DDD9D0] pb-3">
                <strong className="block text-[#1A232B]">Pertambangan</strong>
                Pemahaman dasar operasi tambang, pengelolaan sumber daya, dan
                keselamatan kerja lapangan.
              </li>
              <li className="border-b border-[#DDD9D0] pb-3">
                <strong className="block text-[#1A232B]">Metalurgi</strong>
                Pengolahan mineral, ekstraksi pirometalurgi dan hidrometalurgi,
                serta analisis sifat material logam.
              </li>
              <li>
                <strong className="block text-[#1A232B]">Eksplorasi</strong>
                Pengenalan karakterisasi endapan mineral, sampling geologi, dan
                kajian pemodelan cadangan.
              </li>
            </ul>
          </aside>
        </section>

        <section
          aria-label="Halaman terkait profil"
          className="grid gap-5 border-t border-[#DDD9D0] pt-8 md:grid-cols-3"
        >
          <div className="space-y-2 border-l-2 border-[#006AA6] pl-4">
            <Compass className="h-5 w-5 text-[#006AA6]" aria-hidden="true" />
            <h3 className="font-heading text-lg font-bold text-[#1A232B]">
              Sejarah &amp; Afiliasi
            </h3>
            <p className="text-sm leading-relaxed text-[#42505C]">
              Penjelasan posisi chapter dalam ekosistem SME dan catatan mengenai
              verifikasi kronologi pendirian.
            </p>
            <Link
              href="/about/history"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#006AA6] hover:underline"
            >
              <span>Baca selengkapnya</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-2 border-l-2 border-[#507B1B] pl-4">
            <Layers className="h-5 w-5 text-[#507B1B]" aria-hidden="true" />
            <h3 className="font-heading text-lg font-bold text-[#1A232B]">
              Struktur Organisasi
            </h3>
            <p className="text-sm leading-relaxed text-[#42505C]">
              Pembagian peran Badan Pengurus Harian dan divisi pelaksana program
              kerja SMENET UNTIRTA.
            </p>
            <Link
              href="/about/organization"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#006AA6] hover:underline"
            >
              <span>Lihat struktur</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-2 border-l-2 border-[#1A232B] pl-4">
            <Users className="h-5 w-5 text-[#1A232B]" aria-hidden="true" />
            <h3 className="font-heading text-lg font-bold text-[#1A232B]">
              Daftar Pengurus
            </h3>
            <p className="text-sm leading-relaxed text-[#42505C]">
              Telusuri bagan alir kepengurusan aktif Periode 2026/2027 beserta
              foto dan peran tiap jabatan.
            </p>
            <Link
              href="/people"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#006AA6] hover:underline"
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
