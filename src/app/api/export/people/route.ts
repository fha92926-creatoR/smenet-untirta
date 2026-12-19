import { NextRequest, NextResponse } from "next/server";
import { generatePeoplePDF } from "@/lib/pdf-export";
import { getDb } from "@/lib/db";
import type { Person, Department, Period, Assignment } from "@/features/people/types";
import { listPeriods, listDepartments, listAllPeople, listAllAssignments } from "@/features/people/service";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const format = searchParams.get("format") as "pdf" | "json" | null;

    const [people, departments, periods, assignments] = await Promise.all([
      listAllPeople(),
      listDepartments(),
      listPeriods(),
      listAllAssignments(),
    ]);

    if (format === "json") {
      return NextResponse.json({ people, departments, periods, assignments });
    }

    const pdfBuffer = await generatePeoplePDF(
      people,
      departments,
      periods,
      assignments,
      {
        title: "Struktur Kepengurusan SMENET UNTIRTA",
        subtitle: `Periode Aktif: ${periods.find((p: Period) => p.isActive)?.label ?? "Belum ditentukan"}`,
        generatedBy: "Divisi IT SMENET UNTIRTA",
        generatedAt: new Date(),
      },
    );

    return new NextResponse(Buffer.from(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="struktur-pengurus-smenet-${new Date().toISOString().slice(0, 10)}.pdf"`,
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (error) {
    console.error("Export people error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal mengekspor data pengurus" },
      { status: 500 },
    );
  }
}