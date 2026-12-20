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
      <section className="border-b border-[var(--border-hairline)] bg-[var(--paper)]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-green)]">
            Kemitraan &amp; Kolaborasi
          </p>
          <h1 className="mt-1.5 page-title text-[var(--ink)]">
            Kolaborasi bersama SMENET UNTIRTA
          </h1>
          <p className="mt-3 max-w-2xl text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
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
            className="section-title text-[var(--ink)]"
          >
            Bentuk Kolaborasi yang Dapat Dijalankan
          </h2>
          <ol className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {COLLABORATION_FORMATS.map((item) => (
              <li
                key={item.code}
                className="py-5 grid gap-2 md:grid-cols-12 md:items-baseline"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)] md:col-span-2">
                  Bidang {item.code}
                </span>
                <div className="md:col-span-10 space-y-1">
                  <h3 className="text-lg font-semibold text-[var(--ink)]">
                    {item.title}
                  </h3>
                  <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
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
          <div className="md:col-span-7 rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-6 space-y-4">
            <h2
              id="kanal-kemitraan"
              className="section-title text-[var(--ink)]"
            >
              Kanal Komunikasi Terverifikasi
            </h2>
            <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
              Komunikasi awal untuk penawaran pembicara tamu, kunjungan
              industri, dukungan kegiatan, maupun kerja sama akademik dapat
              disampaikan melalui kanal resmi SMENET UNTIRTA Student Chapter.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={OFFICIAL_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded bg-[var(--sme-blue)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
              >
                <span>Instagram @smenet.untirtasc</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/contact"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded border border-[var(--border-strong)] bg-[var(--paper)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--sme-blue)] hover:text-[var(--sme-blue)]"
              >
                <span>Halaman kontak chapter</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <aside className="md:col-span-5 rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
              <Info className="h-4 w-4 text-[var(--sme-blue)]" aria-hidden="true" />
              <span>Kebijakan Publikasi Mitra</span>
            </div>
            <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
              Nama serta identitas visual mitra resmi hanya ditampilkan setelah
              bentuk kolaborasi dan persetujuan publikasi dikonfirmasi oleh
              pengurus SMENET UNTIRTA Student Chapter.
            </p>
            <p className="text-base font-normal leading-[1.6] text-[var(--ink-muted)]">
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
