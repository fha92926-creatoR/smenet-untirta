import { ArrowRight, ArrowUpRight, Info } from "lucide-react";
import Link from "next/link";
import { OFFICIAL_INSTAGRAM_URL, PublicShell } from "@/components/PublicShell";

const COLLABORATION_FORMATS = [
  {
    code: "01",
    title: "Kuliah Tamu dan Pembicara Industri",
    description:
      "Sesi berbagi pengetahuan bersama dosen, alumni, atau praktisi pertambangan, pengolahan mineral, metalurgi, dan keselamatan kerja.",
  },
  {
    code: "02",
    title: "Kunjungan Lapangan dan Fasilitas Industri",
    description:
      "Kunjungan akademik terstruktur ke pabrik smelter, laboratorium pengujian material, atau fasilitas operasi tambang untuk mahasiswa.",
  },
  {
    code: "03",
    title: "Workshop Teknis dan Kajian Bersama",
    description:
      "Pelatihan perangkat lunak rekayasa, analisis proses metalurgi, atau diskusi teknis kolaboratif bersama chapter mahasiswa dan komunitas profesi.",
  },
  {
    code: "04",
    title: "Dukungan Kegiatan Akademik Chapter",
    description:
      "Kolaborasi penyelenggaraan seminar, kompetisi keilmuan mahasiswa, atau penyediaan bahan bacaan dan studi kasus teknis.",
  },
];

export default function PartnershipsPage() {
  return (
    <PublicShell>
      <section className="border-b border-[#DDD9D0] bg-[#FAF9F6]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#507B1B]">
            Kemitraan &amp; Kolaborasi
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold text-[#1A232B] sm:text-4xl">
            Kolaborasi bersama SMENET UNTIRTA
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#42505C]">
            Kami membuka ruang kerja sama akademik dan pengembangan wawasan
            industri bagi dosen, alumni, praktisi, maupun sesama student chapter
            di bidang pertambangan, metalurgi, dan eksplorasi.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-10">
        <section aria-labelledby="bentuk-kolaborasi" className="space-y-4">
          <h2
            id="bentuk-kolaborasi"
            className="font-heading text-2xl font-bold text-[#1A232B]"
          >
            Bentuk Kolaborasi yang Dapat Dijalankan
          </h2>
          <ol className="divide-y divide-[#DDD9D0] border-y border-[#DDD9D0]">
            {COLLABORATION_FORMATS.map((item) => (
              <li
                key={item.code}
                className="py-5 grid gap-2 md:grid-cols-12 md:items-baseline"
              >
                <span className="font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6] md:col-span-2">
                  Bidang {item.code}
                </span>
                <div className="md:col-span-10 space-y-1">
                  <h3 className="font-heading text-lg font-bold text-[#1A232B]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#42505C] sm:text-base">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="kanal-kemitraan"
          className="grid gap-6 md:grid-cols-12"
        >
          <div className="md:col-span-7 rounded border border-[#DDD9D0] bg-white p-6 space-y-4">
            <h2
              id="kanal-kemitraan"
              className="font-heading text-xl font-bold text-[#1A232B]"
            >
              Kanal Komunikasi Terverifikasi
            </h2>
            <p className="text-sm leading-relaxed text-[#42505C]">
              Komunikasi awal untuk penawaran pembicara tamu, kunjungan
              industri, dukungan kegiatan, maupun kerja sama akademik dapat
              disampaikan melalui kanal resmi SMENET UNTIRTA Student Chapter.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={OFFICIAL_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded bg-[#006AA6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005282]"
              >
                <span>Instagram @smenet.untirtasc</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/contact"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded border border-[#C8C3B8] bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
              >
                <span>Halaman kontak chapter</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <aside className="md:col-span-5 rounded border border-[#DDD9D0] bg-[#F3F1EB] p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1A232B]">
              <Info className="h-4 w-4 text-[#006AA6]" aria-hidden="true" />
              <span>Kebijakan Publikasi Mitra</span>
            </div>
            <p className="text-sm leading-relaxed text-[#42505C]">
              Nama serta identitas visual mitra resmi hanya ditampilkan setelah
              bentuk kolaborasi dan persetujuan publikasi dikonfirmasi oleh
              pengurus SMENET UNTIRTA Student Chapter.
            </p>
            <p className="text-xs leading-relaxed text-[#5C6975]">
              Untuk pengiriman proposal kerja sama atau permintaan surat resmi
              chapter, silakan hubungi Divisi Hubungan Eksternal melalui kanal
              resmi di samping.
            </p>
          </aside>
        </section>
      </div>
    </PublicShell>
  );
}
