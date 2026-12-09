"use client";

import { ArrowLeft, ArrowRight, Pencil } from "lucide-react";
import Link from "next/link";
import { useCallback } from "react";
import { OrgFlowchart } from "@/components/OrgFlowchart";
import { PublicShell } from "@/components/PublicShell";
import { canPublishOrDelete } from "@/features/auth/types";
import { useAuthSession } from "@/features/auth/use-auth-session";
import { listOrgChartNodes } from "@/features/orgchart/service";
import type { OrgChartNode } from "@/features/orgchart/types";
import { listDepartments } from "@/features/people/service";
import type { Department } from "@/features/people/types";
import { useSmenetQuery } from "@/lib/use-smenet-data";

interface OrganizationPayload {
  nodes: OrgChartNode[];
  departments: Department[];
}

export default function OrganizationPage() {
  const { session } = useAuthSession();
  const canEditChart = Boolean(session && canPublishOrDelete(session.role));

  const fetcher = useCallback(async (): Promise<OrganizationPayload> => {
    const [nodes, departments] = await Promise.all([
      listOrgChartNodes(),
      listDepartments(),
    ]);
    return { nodes, departments };
  }, []);

  const { data, loading, error } = useSmenetQuery(fetcher);

  return (
    <PublicShell>
      <section className="border-b border-[#DDD9D0] bg-[#FAF9F6]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006AA6] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke profil chapter</span>
          </Link>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6]">
                Tentang · Struktur Kepengurusan
              </p>
              <h1 className="font-heading text-3xl font-bold text-[#1A232B] sm:text-4xl">
                Bagan Alir Struktur Kepengurusan
              </h1>
              <p className="max-w-2xl text-base text-[#42505C]">
                Diagram alir koordinasi Badan Pengurus Harian dan divisi
                operasional SMENET UNTIRTA Student Chapter.
              </p>
            </div>

            {canEditChart && (
              <Link
                href="/admin/organization"
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded bg-[#006AA6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005282]"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                <span>Sunting bagan struktur</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 space-y-12">
        {error && (
          <div
            role="alert"
            className="rounded border border-[#E0B4B4] bg-[#FDF2F2] p-4 text-sm text-[#7A2020]"
          >
            {error}
          </div>
        )}

        {/* Interactive Flowchart Section */}
        <section aria-labelledby="judul-diagram-struktur" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="judul-diagram-struktur"
              className="font-heading text-2xl font-bold text-[#1A232B]"
            >
              Diagram Alir Koordinasi Chapter
            </h2>
            <span className="text-xs text-[#5C6975]">
              Bagan dapat diperbarui langsung oleh Admin dan Superadmin
            </span>
          </div>

          {loading ? (
            <div className="h-72 rounded border border-[#DDD9D0] bg-[#F3F1EB]" />
          ) : (
            <OrgFlowchart nodes={data?.nodes ?? []} />
          )}
        </section>

        {/* Reference Division Focus List */}
        {!loading && data && data.departments.length > 0 && (
          <section aria-labelledby="judul-fokus-divisi" className="space-y-4">
            <div className="border-b-2 border-[#1A232B] pb-2">
              <h2
                id="judul-fokus-divisi"
                className="font-heading text-2xl font-bold text-[#1A232B]"
              >
                Ringkasan Ruang Lingkup Divisi
              </h2>
            </div>

            <ol className="divide-y divide-[#DDD9D0] border-b border-[#DDD9D0]">
              {data.departments.map((dept, index) => (
                <li key={dept.id} className="py-5">
                  <div className="grid gap-3 md:grid-cols-12 md:items-start">
                    <div className="md:col-span-4 space-y-0.5">
                      <span className="font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6]">
                        0{index + 1} · {dept.shortCode}
                      </span>
                      <h3 className="font-heading text-lg font-bold text-[#1A232B]">
                        {dept.name}
                      </h3>
                    </div>
                    <div className="md:col-span-8 space-y-2.5">
                      <p className="text-sm leading-relaxed text-[#2E3A44]">
                        {dept.summary}
                      </p>
                      <ul className="space-y-1 text-sm text-[#42505C]">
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
          </section>
        )}

        <div className="rounded border border-[#DDD9D0] bg-[#F3F1EB] p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-heading text-lg font-bold text-[#1A232B]">
              Ingin melihat daftar pengurus per periode?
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
