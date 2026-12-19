import { NextRequest, NextResponse } from "next/server";
import { generatePublicationsPDF } from "@/lib/pdf-export";
import { listAllPublications } from "@/features/publications/service";
import { getMediaMap } from "@/features/media/service";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status") as "all" | "draft" | "published" | null;
    const format = searchParams.get("format") as "pdf" | "json" | null;

    const publications = await listAllPublications();
    const mediaMap = await getMediaMap();

    let filtered = publications;
    if (status === "draft") filtered = publications.filter((p) => p.status === "draft");
    else if (status === "published") filtered = publications.filter((p) => p.status === "published");

    if (format === "json") {
      return NextResponse.json({ publications: filtered, mediaMap: Object.fromEntries(mediaMap) });
    }

    const pdfBuffer = await generatePublicationsPDF(filtered, {
      title: "Daftar Publikasi SMENET UNTIRTA",
      subtitle: status
        ? `Filter Status: ${status === "draft" ? "Draf" : status === "published" ? "Terbit" : "Semua"}`
        : "Semua Publikasi (Draf & Terbit)",
      generatedBy: "Divisi IT SMENET UNTIRTA",
      generatedAt: new Date(),
    });

    return new NextResponse(Buffer.from(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="daftar-publikasi-smenet-${new Date().toISOString().slice(0, 10)}.pdf"`,
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (error) {
    console.error("Export publications error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal mengekspor publikasi" },
      { status: 500 },
    );
  }
}