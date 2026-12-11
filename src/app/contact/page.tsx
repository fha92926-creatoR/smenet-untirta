import { ArrowUpRight, Info, MapPin } from "lucide-react";
import Link from "next/link";
import { OFFICIAL_INSTAGRAM_URL, PublicShell } from "@/components/PublicShell";

export default function ContactPage() {
  return (
    <PublicShell>
      <section className="border-b border-[#DDD9D0] bg-[#FAF9F6]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#006AA6]">
            Kontak Chapter
          </p>
          <h1 className="mt-1.5 page-title text-[#1A232B]">
            Hubungi SMENET UNTIRTA Student Chapter
          </h1>
          <p className="mt-2.5 max-w-2xl text-base font-normal leading-[1.6] text-[#42505C]">
            Informasi kanal resmi untuk pertanyaan kegiatan mahasiswa, informasi
            OPREC, maupun koordinasi kemitraan.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded border border-[#DDD9D0] bg-white p-6 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#006AA6]">
              Kanal Resmi Terverifikasi
            </p>
            <h2 className="section-title text-[#1A232B]">
              Instagram SMENET UNTIRTA
            </h2>
            <p className="text-base font-normal leading-[1.6] text-[#42505C]">
              Kanal informasi dan pesan langsung resmi yang saat ini aktif
              digunakan pengurus chapter untuk pengumuman kegiatan dan komunikasi
              awal.
            </p>
            <div className="pt-2">
              <a
                href={OFFICIAL_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded bg-[#006AA6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005282]"
              >
                <span>Buka @smenet.untirtasc</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <p className="break-all text-xs text-[#5C6975]">
              {OFFICIAL_INSTAGRAM_URL}
            </p>
          </section>

          <section className="rounded border border-[#DDD9D0] bg-white p-6 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#507B1B]">
              Lingkungan Kampus
            </p>
            <h2 className="section-title text-[#1A232B]">
              Fakultas Teknik UNTIRTA
            </h2>
            <div className="flex items-start gap-2.5 text-base font-normal leading-[1.6] text-[#42505C]">
              <MapPin
                className="mt-1 h-4 w-4 shrink-0 text-[#006AA6]"
                aria-hidden="true"
              />
              <p>
                Universitas Sultan Ageng Tirtayasa (UNTIRTA), Kampus Fakultas
                Teknik, Cilegon, Banten.
              </p>
            </div>
            <p className="text-base font-normal leading-[1.6] text-[#42505C]">
              Untuk usulan kolaborasi pembicara atau kunjungan lapangan, silakan
              tinjau halaman{" "}
              <Link
                href="/partnerships"
                className="font-semibold text-[#006AA6] hover:underline"
              >
                Kemitraan
              </Link>
              .
            </p>
          </section>
        </div>

        <aside className="rounded border border-[#BCDCEE] bg-[#EAF4FA] p-5 flex items-start gap-3">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-[#006AA6]"
            aria-hidden="true"
          />
          <div className="space-y-1 text-base text-[#1A232B]">
            <p className="text-sm font-semibold text-[#005282]">
              Koordinasi Resmi &amp; Tindak Lanjut Pesan
            </p>
            <p className="text-base font-normal leading-[1.6] text-[#2E3A44]">
              Seluruh pertanyaan kegiatan mahasiswa, informasi keanggotaan,
              serta usulan kemitraan dipusatkan melalui kanal resmi Instagram{" "}
              <strong className="text-[#1A232B]">@smenet.untirtasc</strong> agar
              terpantau dan ditindaklanjuti langsung oleh pengurus aktif Periode
              2026/2027.
            </p>
          </div>
        </aside>
      </div>
    </PublicShell>
  );
}
