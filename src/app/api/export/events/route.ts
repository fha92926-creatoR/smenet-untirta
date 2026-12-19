import { NextRequest, NextResponse } from "next/server";
import { generateEventsPDF } from "@/lib/pdf-export";
import { listAllEvents } from "@/features/events/service";
import { getMediaMap } from "@/features/media/service";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status") as "all" | "draft" | "published" | null;
    const format = searchParams.get("format") as "pdf" | "json" | null;

    const events = await listAllEvents();
    const mediaMap = await getMediaMap();

    let filtered = events;
    if (status === "draft") filtered = events.filter((e) => e.status === "draft");
    else if (status === "published") filtered = events.filter((e) => e.status === "published");

    if (format === "json") {
      return NextResponse.json({ events: filtered, mediaMap: Object.fromEntries(mediaMap) });
    }

    const pdfBuffer = await generateEventsPDF(filtered, {
      title: "Laporan Kegiatan SMENET UNTIRTA",
      subtitle: status
        ? `Filter Status: ${status === "draft" ? "Draf" : status === "published" ? "Terbit" : "Semua"}`
        : "Semua Kegiatan (Draf & Terbit)",
      generatedBy: "Divisi IT SMENET UNTIRTA",
      generatedAt: new Date(),
    });

    return new NextResponse(Buffer.from(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="laporan-kegiatan-smenet-${new Date().toISOString().slice(0, 10)}.pdf"`,
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (error) {
    console.error("Export events error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal mengekspor kegiatan" },
      { status: 500 },
    );
  }
}