"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useCallback } from "react";
import { PublicShell } from "@/components/PublicShell";
import { listDepartments } from "@/features/people/service";
import type { Department } from "@/features/people/types";
import { useSmenetQuery } from "@/lib/use-smenet-data";

export default function OrganizationPage() {
  const fetcher = useCallback(async (): Promise<Department[]> => {
    return listDepartments();
  }, []);

  const { data: departments, loading, error } = useSmenetQuery(fetcher);

  return (
    <PublicShell>
      <section className="border-b border-[#DDD9D0] bg-[#FAF9F6]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006AA6] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke profil chapter</span>
          </Link>
          <p className="mt-4 font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6]">
            Tentang · Struktur Organisasi
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold text-[#1A232B] sm:text-4xl">
            Struktur dan Pembagian Divisi
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#42505C]">
            Gambaran peran Badan Pengurus Harian dan divisi operasional dalam
            menjalankan program kerja SMENET UNTIRTA Student Chapter.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
        {error && (
          <div
            role="alert"
            className="rounded border border-[#E0B4B4] bg-[#FDF2F2] p-4 text-sm text-[#7A2020]"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            <div className="h-32 rounded bg-[#F3F1EB]" />
            <div className="h-32 rounded bg-[#F3F1EB]" />
          </div>
        ) : (
          <ol className="divide-y divide-[#DDD9D0] border-y border-[#DDD9D0]">
            {(departments ?? []).map((dept, index) => (
              <li key={dept.id} className="py-6">
                <div className="grid gap-4 md:grid-cols-12 md:items-start">
                  <div className="md:col-span-4 space-y-1">
                    <span className="font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6]">
                      0{index + 1} · {dept.shortCode}
                    </span>
                    <h2 className="font-heading text-xl font-bold text-[#1A232B]">
                      {dept.name}
                    </h2>
                  </div>
                  <div className="md:col-span-8 space-y-3">
                    <p className="text-sm leading-relaxed text-[#2E3A44] sm:text-base">
                      {dept.summary}
                    </p>
                    <ul className="space-y-1.5 text-sm text-[#42505C]">
                      {dept.focusAreas.map((area) => (
                        <li key={area} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#507B1B]"
                          />
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}

        <div className="rounded border border-[#DDD9D0] bg-[#F3F1EB] p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-heading text-lg font-bold text-[#1A232B]">
              Ingin melihat nama pengurus per periode?
            </h2>
            <p className="text-sm text-[#42505C]">
              Halaman Pengurus menampilkan daftar penugasan berdasarkan periode
              aktif maupun arsip periode sebelumnya.
            </p>
          </div>
          <Link
            href="/people"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded bg-[#006AA6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005282]"
          >
            <span>Lihat daftar pengurus</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
