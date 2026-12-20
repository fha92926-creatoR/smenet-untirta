"use client";

import { ArrowLeft, ArrowRight, Pencil } from "lucide-react";
import Link from "next/link";
import { useCallback } from "react";
import { OrgFlowchart } from "@/components/OrgFlowchart";
import { PublicShell } from "@/components/PublicShell";
import { StatusBadge } from "@/components/StatusBadge";
import { canPublishOrDelete } from "@/features/auth/types";
import { useAuthSession } from "@/features/auth/use-auth-session";
import { getMediaMap } from "@/features/media/service";
import type { MediaAsset } from "@/features/media/types";
import { ACTIVE_PERIOD_LABEL } from "@/features/orgchart/seed";
import { listOrgChartNodes } from "@/features/orgchart/service";
import type { OrgChartNode } from "@/features/orgchart/types";
import { listDepartments } from "@/features/people/service";
import type { Department } from "@/features/people/types";
import { useSmenetQuery } from "@/lib/use-smenet-data";

interface OrganizationPayload {
  nodes: OrgChartNode[];
  departments: Department[];
  mediaMap: Map<string, MediaAsset>;
}

export default function OrganizationPage() {
  const { session } = useAuthSession();
  const canEditChart = Boolean(session && canPublishOrDelete(session.role));

  const fetcher = useCallback(async (): Promise<OrganizationPayload> => {
    const [nodes, departments, mediaMap] = await Promise.all([
      listOrgChartNodes(),
      listDepartments(),
      getMediaMap(),
    ]);
    return { nodes, departments, mediaMap };
  }, []);

  const { data, loading, error } = useSmenetQuery(fetcher);

  return (
    <PublicShell>
      <section className="border-b border-[var(--border-hairline)] bg-[var(--paper)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sme-blue)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke profil chapter</span>
          </Link>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]">
                  Tentang Â· Struktur Kepengurusan
                </p>
                <StatusBadge label={ACTIVE_PERIOD_LABEL} tone="open" />
              </div>
              <h1 className="page-title text-[var(--ink)]">
                Bagan Alir Struktur Kepengurusan
              </h1>
              <p className="max-w-2xl text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
                Diagram alir koordinasi Badan Pengurus Harian dan divisi
                operasional SMENET UNTIRTA Student Chapter {ACTIVE_PERIOD_LABEL}.
              </p>
            </div>

            {canEditChart && (
              <Link
                href="/admin/organization"
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded bg-[var(--sme-blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                <span>Sunting bagan &amp; foto</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 space-y-12">
        {error && (
          <div
            role="alert"
            className="rounded border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4 text-sm text-[var(--danger-text)]"
          >
            {error}
          </div>
        )}

        <section aria-labelledby="judul-diagram-struktur" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="judul-diagram-struktur"
              className="section-title text-[var(--ink)]"
            >
              Diagram Alir Koordinasi ({ACTIVE_PERIOD_LABEL})
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">
              Bagan dan foto dapat diperbarui langsung oleh Admin dan Superadmin
            </span>
          </div>

          {loading ? (
            <div className="h-72 rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)]" />
          ) : (
            <OrgFlowchart
              nodes={data?.nodes ?? []}
              mediaMap={data?.mediaMap}
            />
          )}
        </section>

        {!loading && data && data.departments.length > 0 && (
          <section aria-labelledby="judul-fokus-divisi" className="space-y-4">
            <div className="border-b-2 border-[var(--ink)] pb-2">
              <h2
                id="judul-fokus-divisi"
                className="section-title text-[var(--ink)]"
              >
                Ringkasan Ruang Lingkup Divisi
              </h2>
            </div>

            <ol className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
              {data.departments.map((dept, index) => (
                <li key={dept.id} className="py-5">
                  <div className="grid gap-3 md:grid-cols-12 md:items-start">
                    <div className="md:col-span-4 space-y-0.5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]">
                        0{index + 1} Â· {dept.shortCode}
                      </span>
                      <h3 className="text-lg font-semibold text-[var(--ink)]">
                        {dept.name}
                      </h3>
                    </div>
                    <div className="md:col-span-8 space-y-2.5">
                      <p className="text-base font-normal leading-[1.6] text-[var(--ink)]">
                        {dept.summary}
                      </p>
                      <ul className="space-y-1.5 text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
                        {dept.focusAreas.map((area) => (
                          <li key={area} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--sme-green)]"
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

        <div className="rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-[var(--ink)]">
              Kepengurusan Aktif {ACTIVE_PERIOD_LABEL}
            </h2>
            <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
              Buka halaman Pengurus untuk tampilan khusus bagan kepengurusan
              periode berjalan.
            </p>
          </div>
          <Link
            href="/people"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded bg-[var(--sme-blue)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
          >
            <span>Buka halaman pengurus</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
