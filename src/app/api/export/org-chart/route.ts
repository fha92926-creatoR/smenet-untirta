import { NextRequest, NextResponse } from "next/server";
import { generateOrgChartPDF } from "@/lib/pdf-export";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const format = searchParams.get("format") as "pdf" | "json" | null;

    const db = await getDb();
    const nodes = await db.getAll("orgChartNodes");

    if (format === "json") {
      return NextResponse.json({ nodes });
    }

    const pdfBuffer = await generateOrgChartPDF(
      nodes.map((n) => ({
        id: n.id,
        name: n.title,
        role: n.subtitle,
        department: n.category,
        parentId: n.parentId,
        level: n.sortOrder,
      })),
      {
        title: "Diagram Alir Struktur Organisasi SMENET UNTIRTA",
        subtitle: `Total ${nodes.length} node struktur · Periode 2026/2027`,
        generatedBy: "Divisi IT SMENET UNTIRTA",
        generatedAt: new Date(),
      },
    );

    return new NextResponse(Buffer.from(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="diagram-struktur-smenet-${new Date().toISOString().slice(0, 10)}.pdf"`,
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (error) {
    console.error("Export org chart error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal mengekspor diagram struktur" },
      { status: 500 },
    );
  }
}