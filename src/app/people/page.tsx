"use client";

import { ArrowRight, History } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { PublicShell } from "@/components/PublicShell";
import { StatusBadge } from "@/components/StatusBadge";
import {
  listAssignmentsByPeriod,
  listDepartments,
  listPeriods,
} from "@/features/people/service";
import type {
  Department,
  Period,
  ResolvedAssignment,
} from "@/features/people/types";
import { useSmenetQuery } from "@/lib/use-smenet-data";

interface PeopleBasePayload {
  periods: Period[];
  departments: Department[];
}

export default function PeoplePage() {
  const baseFetcher = useCallback(async (): Promise<PeopleBasePayload> => {
    const [periods, departments] = await Promise.all([
      listPeriods(),
      listDepartments(),
    ]);
    return { periods, departments };
  }, []);

  const { data: baseData, loading: baseLoading, error: baseError } =
    useSmenetQuery(baseFetcher);

  const [selectedPeriodId, setSelectedPeriodId] = useState<string>("");
  const [selectedDepartmentId, setSelectedDepartmentId] =
    useState<string>("all");

  const activePeriodId =
    selectedPeriodId ||
    baseData?.periods.find((p) => p.isActive)?.id ||
    baseData?.periods[0]?.id ||
    "";

  const assignmentsFetcher = useCallback(async (): Promise<
    ResolvedAssignment[]
  > => {
    if (!activePeriodId) return [];
    return listAssignmentsByPeriod(activePeriodId);
  }, [activePeriodId]);

  const {
    data: assignments,
    loading: assignmentsLoading,
    error: assignmentsError,
  } = useSmenetQuery(assignmentsFetcher);

  const currentPeriod = baseData?.periods.find((p) => p.id === activePeriodId);

  const filteredAssignments = (assignments ?? []).filter((item) =>
    selectedDepartmentId === "all"
      ? true
      : item.department.id === selectedDepartmentId,
  );

  // Group assignments by department order for clean scannable directory
  const grouped = (baseData?.departments ?? [])
    .map((dept) => ({
      department: dept,
      members: filteredAssignments.filter(
        (item) => item.department.id === dept.id,
      ),
    }))
    .filter((group) => group.members.length > 0);

  return (
    <PublicShell>
      <section className="border-b border-[#DDD9D0] bg-[#FAF9F6]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#006AA6]">
            Kepengurusan &amp; Regenerasi
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold text-[#1A232B] sm:text-4xl">
            Pengurus SMENET UNTIRTA
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#42505C]">
            Pilih periode kepengurusan untuk melihat penempatan divisi dan
            jabatan pengurus. Nama pengurus di bawah ini merupakan data contoh
            simulasi demo.
          </p>

          {/* Period Switcher */}
          {!baseLoading && baseData && (
            <div className="mt-6 space-y-4">
              <div
                role="group"
                aria-label="Pemilih periode kepengurusan"
                className="flex flex-wrap items-center gap-2"
              >
                {baseData.periods.map((period) => {
                  const selected = period.id === activePeriodId;
                  return (
                    <button
                      key={period.id}
                      type="button"
                      onClick={() => setSelectedPeriodId(period.id)}
                      aria-pressed={selected}
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded border px-4 py-2 text-sm font-semibold transition-colors ${
                        selected
                          ? "border-[#006AA6] bg-[#006AA6] text-white"
                          : "border-[#C8C3B8] bg-white text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
                      }`}
                    >
                      <span>{period.label}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-xs ${
                          selected
                            ? "bg-white/20 text-white"
                            : "bg-[#F3F1EB] text-[#5C6975]"
                        }`}
                      >
                        {period.isActive ? "Aktif" : "Arsip"}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Department Filter */}
              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="filter-divisi"
                  className="text-xs font-semibold uppercase tracking-wide text-[#5C6975]"
                >
                  Filter divisi:
                </label>
                <select
                  id="filter-divisi"
                  value={selectedDepartmentId}
                  onChange={(e) => setSelectedDepartmentId(e.target.value)}
                  className="min-h-[40px] rounded border border-[#C8C3B8] bg-white px-3 py-1.5 text-sm text-[#1A232B]"
                >
                  <option value="all">Semua divisi</option>
                  {baseData.departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
                {selectedDepartmentId !== "all" && (
                  <button
                    type="button"
                    onClick={() => setSelectedDepartmentId("all")}
                    className="text-sm font-semibold text-[#006AA6] hover:underline px-2 py-1"
                  >
                    Hapus filter divisi
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
        {(baseError || assignmentsError) && (
          <div
            role="alert"
            className="rounded border border-[#E0B4B4] bg-[#FDF2F2] p-4 text-sm text-[#7A2020]"
          >
            {baseError || assignmentsError}
          </div>
        )}

        {currentPeriod && (
          <div className="flex flex-col gap-2 rounded border border-[#DDD9D0] bg-[#F3F1EB] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-lg font-bold text-[#1A232B]">
                  {currentPeriod.label}
                </h2>
                <StatusBadge
                  label={
                    currentPeriod.isActive ? "Periode berjalan" : "Arsip periode"
                  }
                  tone={currentPeriod.isActive ? "open" : "past"}
                />
              </div>
              <p className="text-sm text-[#42505C]">{currentPeriod.summary}</p>
            </div>
            <Link
              href="/about/organization"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#006AA6] hover:underline shrink-0"
            >
              <span>Tentang tugas tiap divisi</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}

        {baseLoading || assignmentsLoading ? (
          <div className="space-y-4">
            <div className="h-32 rounded bg-[#F3F1EB]" />
            <div className="h-32 rounded bg-[#F3F1EB]" />
          </div>
        ) : grouped.length === 0 ? (
          <div className="rounded border border-[#DDD9D0] bg-white p-8 text-center space-y-3">
            <p className="font-heading text-lg font-bold text-[#1A232B]">
              Tidak ada data pengurus untuk pilihan ini
            </p>
            <p className="text-sm text-[#42505C]">
              Divisi yang dipilih tidak memiliki catatan penugasan pada periode{" "}
              {currentPeriod?.yearRange}.
            </p>
            <button
              type="button"
              onClick={() => setSelectedDepartmentId("all")}
              className="inline-flex min-h-[40px] items-center rounded bg-[#006AA6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005282]"
            >
              Tampilkan semua divisi
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {grouped.map(({ department, members }) => (
              <section
                key={department.id}
                aria-labelledby={`divisi-${department.id}`}
                className="space-y-4"
              >
                <div className="border-b-2 border-[#1A232B] pb-2 flex flex-wrap items-baseline justify-between gap-2">
                  <h3
                    id={`divisi-${department.id}`}
                    className="font-heading text-xl font-bold text-[#1A232B]"
                  >
                    {department.name}
                  </h3>
                  <span className="text-xs font-medium text-[#5C6975]">
                    {members.length} pengurus pada {currentPeriod?.yearRange}
                  </span>
                </div>

                <ul className="divide-y divide-[#DDD9D0] border-b border-[#DDD9D0]">
                  {members.map(({ assignment, person, otherPeriods }) => (
                    <li
                      key={assignment.id}
                      className="py-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-heading text-lg font-bold text-[#1A232B]">
                            {person.fullName}
                          </h4>
                          <span className="rounded border border-[#BCDCEE] bg-[#EAF4FA] px-2 py-0.5 text-xs font-semibold text-[#005282]">
                            {assignment.roleTitle}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[#5C6975]">
                          {person.major} · {person.cohort} · {department.name}
                        </p>
                        <p className="text-sm text-[#42505C]">
                          {person.shortBio}
                        </p>
                      </div>

                      {otherPeriods.length > 0 && (
                        <div className="shrink-0 rounded border border-[#DDD9D0] bg-[#FAF9F6] px-3 py-2 text-xs text-[#42505C] sm:max-w-xs">
                          <p className="flex items-center gap-1.5 font-semibold text-[#1A232B]">
                            <History
                              className="h-3.5 w-3.5 text-[#507B1B]"
                              aria-hidden="true"
                            />
                            <span>Riwayat periode lain</span>
                          </p>
                          <ul className="mt-1 space-y-0.5">
                            {otherPeriods.map((other) => (
                              <li key={`${other.yearRange}-${other.roleTitle}`}>
                                <strong>{other.yearRange}:</strong>{" "}
                                {other.roleTitle} ({other.departmentName})
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
