"use client";

import { ArrowRight, Pencil } from "lucide-react";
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
import { useSmenetQuery } from "@/lib/use-smenet-data";

interface PeopleFlowchartPayload {
  nodes: OrgChartNode[];
  mediaMap: Map<string, MediaAsset>;
}

export default function PeoplePage() {
  const { session } = useAuthSession();
  const canEditChart = Boolean(session && canPublishOrDelete(session.role));

  const fetcher = useCallback(async (): Promise<PeopleFlowchartPayload> => {
    const [nodes, mediaMap] = await Promise.all([
      listOrgChartNodes(),
      getMediaMap(),
    ]);
    return { nodes, mediaMap };
  }, []);

  const { data, loading, error } = useSmenetQuery(fetcher);

  return (
    <PublicShell>
      <section className="border-b border-[var(--border-hairline)] bg-[var(--paper)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sme-blue)]">
                  Kepengurusan Aktif · {ACTIVE_PERIOD_LABEL}
                </p>
                <StatusBadge label="Aktif 2026/2027" tone="open" />
              </div>
              <h1 className="page-title text-[var(--ink)]">
                Pengurus SMENET UNTIRTA
              </h1>
              <p className="max-w-2xl text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
                Bagan alir susunan kepengurusan aktif {ACTIVE_PERIOD_LABEL} SMENET
                UNTIRTA Student Chapter beserta foto dan peran tiap jabatan.
              </p>
            </div>

            {canEditChart && (
              <Link
                href="/admin/organization"
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded bg-[var(--sme-blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--sme-blue-dark)]"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                <span>Sunting Pengurus &amp; Foto</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
        {error && (
          <div
            role="alert"
            className="rounded border border-[var(--sme-green-border)] bg-[var(--sme-green-soft)] p-4 text-sm text-[var(--sme-green)]"
          >
            {error}
          </div>
        )}

        <div className="flex flex-col gap-2 rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-[var(--ink)]">
                {ACTIVE_PERIOD_LABEL}
              </h2>
              <StatusBadge label="Kepengurusan berjalan" tone="open" />
            </div>
            <p className="text-base font-normal leading-[1.6] text-[var(--ink-secondary)]">
              Menampilkan struktur kepengurusan aktif secara langsung. Nama,
              jabatan, dan foto pengurus dapat diperbarui dari portal pengurus.
            </p>
          </div>
          <Link
            href="/about/organization"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--sme-blue)] hover:underline shrink-0"
          >
            <span>Lihat rincian tugas divisi</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="h-72 rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)]" />
        ) : (
          <OrgFlowchart
            nodes={data?.nodes ?? []}
            mediaMap={data?.mediaMap}
          />
        )}
      </div>
    </PublicShell>
  );
}
