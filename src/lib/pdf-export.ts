import PDFDocument from "pdfkit";
import type { Event } from "@/features/events/types";
import type { Publication } from "@/features/publications/types";
import type { Person, Department, Period, Assignment } from "@/features/people/types";
import type { MediaAsset } from "@/features/media/types";

const PAGE_MARGIN = 48;
const LINE_HEIGHT = 1.45;
const BODY_FONT_SIZE = 10;
const HEADING_FONT_SIZE = 16;
const SUBHEADING_FONT_SIZE = 12;

interface PDFOptions {
  title: string;
  subtitle?: string;
  generatedBy?: string;
  generatedAt?: Date;
}

function writeHeader(doc: PDFKit.PDFDocument, options: PDFOptions) {
  doc.fontSize(HEADING_FONT_SIZE).font("Helvetica-Bold").fillColor("#1A232B").text(options.title, {
    align: "center",
  });

  if (options.subtitle) {
    doc.moveDown(0.3)
      .fontSize(BODY_FONT_SIZE)
      .font("Helvetica")
      .fillColor("#42505C")
      .text(options.subtitle, { align: "center" });
  }

  const metaParts = [];
  if (options.generatedBy) metaParts.push(`Disusun oleh: ${options.generatedBy}`);
  if (options.generatedAt) metaParts.push(`Tanggal: ${options.generatedAt.toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })} WIB`);

  if (metaParts.length > 0) {
    doc.moveDown(0.5)
      .fontSize(8)
      .font("Helvetica-Oblique")
      .fillColor("#5C6975")
      .text(metaParts.join("  |  "), { align: "center" });
  }

  doc.moveDown(0.8)
    .strokeColor("#DDD9D0")
    .lineWidth(1)
    .moveTo(PAGE_MARGIN, doc.y)
    .lineTo(doc.page.width - PAGE_MARGIN, doc.y)
    .stroke();

  doc.moveDown(1);
}

function writeFooter(doc: PDFKit.PDFDocument, pageNum: number, totalPages: number) {
  const pageHeight = doc.page.height;
  doc.fontSize(8)
    .font("Helvetica")
    .fillColor("#8B97A5")
    .text(
      `SMENET UNTIRTA Student Chapter · Fakultas Teknik, Universitas Sultan Ageng Tirtayasa · Halaman ${pageNum} dari ${totalPages}`,
      PAGE_MARGIN,
      pageHeight - 40,
      {
        width: doc.page.width - 2 * PAGE_MARGIN,
        align: "center",
      },
    );
}

async function bufferFromPDF(doc: PDFKit.PDFDocument): Promise<Uint8Array> {
  const chunks: Uint8Array[] = [];
  return new Promise((resolve, reject) => {
    doc.on("data", (chunk: Uint8Array) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
}

export async function generateEventsPDF(events: Event[], options: PDFOptions): Promise<Uint8Array> {
  const doc = new PDFDocument({
    margin: PAGE_MARGIN,
    size: "A4",
    bufferPages: true,
    info: {
      Title: options.title,
      Subject: "Laporan Kegiatan SMENET UNTIRTA",
      Author: "Divisi IT SMENET UNTIRTA",
      Creator: "SMENET Digital Platform",
    },
  });

  writeHeader(doc, options);

  if (events.length === 0) {
    doc.fontSize(BODY_FONT_SIZE).font("Helvetica").fillColor("#42505C").text("Belum ada data kegiatan.", { align: "center" });
  } else {
    events.forEach((evt, idx) => {
      const yStart = doc.y;
      const needsNewPage = yStart > doc.page.height - 160;
      if (needsNewPage) doc.addPage();

      // Category badge
      doc.fontSize(8).font("Helvetica-Bold").fillColor("#006AA6").text(evt.category.toUpperCase(), { continued: false });

      // Title
      doc.moveDown(0.2)
        .fontSize(SUBHEADING_FONT_SIZE)
        .font("Helvetica-Bold")
        .fillColor("#1A232B")
        .text(evt.title);

      // Meta
      doc.moveDown(0.2)
        .fontSize(BODY_FONT_SIZE)
        .font("Helvetica")
        .fillColor("#42505C")
        .text(`Status: ${evt.status === "published" ? "Terbit" : "Draf"}`)
        .text(`Kategori: ${evt.category}`)
        .text(`Mulai: ${evt.startAt ? new Date(evt.startAt).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " pukul " + new Date(evt.startAt).toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }) : "Belum ditentukan"} WIB`)
        .text(`Lokasi: ${evt.location || "Belum diisi"}`);

      if (evt.description) {
        doc.moveDown(0.3)
          .fontSize(BODY_FONT_SIZE)
          .font("Helvetica")
          .fillColor("#42505C")
          .text(`Deskripsi: ${evt.description}`);
      }

      if (evt.documentationSummary) {
        doc.moveDown(0.3)
          .fontSize(BODY_FONT_SIZE)
          .font("Helvetica")
          .fillColor("#42505C")
          .text(`Dokumentasi: ${evt.documentationSummary}`);
      }

      // Separator between events
      if (idx < events.length - 1) {
        doc.moveDown(0.8)
          .strokeColor("#EAE6DD")
          .lineWidth(0.5)
          .moveTo(PAGE_MARGIN, doc.y)
          .lineTo(doc.page.width - PAGE_MARGIN, doc.y)
          .stroke();
        doc.moveDown(0.8);
      }
    });
  }

  // Add page numbers
  const totalPages = doc.bufferedPageRange().count;
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    writeFooter(doc, i + 1, totalPages);
  }

  return bufferFromPDF(doc);
}

export async function generatePublicationsPDF(publications: Publication[], options: PDFOptions): Promise<Uint8Array> {
  const doc = new PDFDocument({
    margin: PAGE_MARGIN,
    size: "A4",
    bufferPages: true,
    info: {
      Title: options.title,
      Subject: "Daftar Publikasi SMENET UNTIRTA",
      Author: "Divisi IT SMENET UNTIRTA",
      Creator: "SMENET Digital Platform",
    },
  });

  writeHeader(doc, options);

  if (publications.length === 0) {
    doc.fontSize(BODY_FONT_SIZE).font("Helvetica").fillColor("#42505C").text("Belum ada data publikasi.", { align: "center" });
  } else {
    publications.forEach((pub, idx) => {
      const needsNewPage = doc.y > doc.page.height - 140;
      if (needsNewPage) doc.addPage();

      doc.fontSize(8).font("Helvetica-Bold").fillColor("#507B1B").text(pub.category.toUpperCase(), { continued: false });

      doc.moveDown(0.2)
        .fontSize(SUBHEADING_FONT_SIZE)
        .font("Helvetica-Bold")
        .fillColor("#1A232B")
        .text(pub.title);

      doc.moveDown(0.2)
        .fontSize(BODY_FONT_SIZE)
        .font("Helvetica")
        .fillColor("#42505C")
        .text(`Penulis: ${pub.author}`)
        .text(`Terbit: ${pub.publishedAt ? new Date(pub.publishedAt).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Belum diisi"}`)
        .text(`Kategori: ${pub.category}`);

      if (pub.excerpt) {
        doc.moveDown(0.3)
          .fontSize(BODY_FONT_SIZE)
          .font("Helvetica")
          .fillColor("#42505C")
          .text(`Kutipan: ${pub.excerpt}`);
      }

      if (idx < publications.length - 1) {
        doc.moveDown(0.8)
          .strokeColor("#EAE6DD")
          .lineWidth(0.5)
          .moveTo(PAGE_MARGIN, doc.y)
          .lineTo(doc.page.width - PAGE_MARGIN, doc.y)
          .stroke();
        doc.moveDown(0.8);
      }
    });
  }

  const totalPages = doc.bufferedPageRange().count;
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    writeFooter(doc, i + 1, totalPages);
  }

  return bufferFromPDF(doc);
}

export async function generatePeoplePDF(
  people: Person[],
  departments: Department[],
  periods: Period[],
  assignments: Assignment[],
  options: PDFOptions
): Promise<Uint8Array> {
  const doc = new PDFDocument({
    margin: PAGE_MARGIN,
    size: "A4",
    layout: "landscape",
    bufferPages: true,
    info: {
      Title: options.title,
      Subject: "Struktur Kepengurusan SMENET UNTIRTA",
      Author: "Divisi IT SMENET UNTIRTA",
      Creator: "SMENET Digital Platform",
    },
  });

  writeHeader(doc, options);

  // Group people by current period assignment
  const currentPeriod = periods.find((p) => p.isActive) ?? periods[0];
  const deptMap = new Map(departments.map((d) => [d.id, d]));
  const assignmentMap = new Map(
    assignments
      .filter((a) => a.periodId === currentPeriod?.id)
      .map((a) => [a.personId, a.departmentId]),
  );

  if (people.length === 0) {
    doc.fontSize(BODY_FONT_SIZE).font("Helvetica").fillColor("#42505C").text("Belum ada data pengurus.", { align: "center" });
  } else {
    // Create table
    const colWidths = [40, 180, 160, 120, 160]; // No, Nama, Divisi, Peran, Periode
    const headers = ["No", "Nama Lengkap", "Divisi", "Peran", "Periode Aktif"];
    const rowHeight = 22;
    const tableTop = doc.y + 10;

    // Draw header row
    doc.fontSize(9).font("Helvetica-Bold").fillColor("#FFFFFF");
    let x = PAGE_MARGIN;
    doc.rect(PAGE_MARGIN, tableTop, doc.page.width - 2 * PAGE_MARGIN, rowHeight).fill("#006AA6");
    headers.forEach((h, i) => {
      doc.text(h, x + 4, tableTop + 6, { width: colWidths[i] - 8, align: i === 0 ? "center" : "left" });
      x += colWidths[i];
    });

    let y = tableTop + rowHeight;
    people.forEach((person, idx) => {
      if (y > doc.page.height - PAGE_MARGIN - rowHeight) {
        doc.addPage();
        y = PAGE_MARGIN;
        // Redraw header
        doc.rect(PAGE_MARGIN, y, doc.page.width - 2 * PAGE_MARGIN, rowHeight).fill("#006AA6");
        x = PAGE_MARGIN;
        headers.forEach((h, i) => {
          doc.text(h, x + 4, y + 6, { width: colWidths[i] - 8, align: i === 0 ? "center" : "left" });
          x += colWidths[i];
        });
        y += rowHeight;
      }

      const deptId = assignmentMap.get(person.id);
      const dept = deptId ? deptMap.get(deptId) : null;
      const assignment = assignments.find((a) => a.personId === person.id && a.periodId === currentPeriod?.id);
      const roleLabel = assignment ? (assignment.isLead ? "Ketua" : "Anggota") : "—";

      doc.fontSize(8).font("Helvetica").fillColor(idx % 2 === 0 ? "#1A232B" : "#42505C");
      if (idx % 2 === 0) {
        doc.rect(PAGE_MARGIN, y, doc.page.width - 2 * PAGE_MARGIN, rowHeight).fill("#F3F1EB");
      }

      x = PAGE_MARGIN;
      const cells = [
        String(idx + 1),
        person.fullName,
        dept?.name || "—",
        roleLabel,
        currentPeriod?.label || "—",
      ];
      cells.forEach((cell, i) => {
        doc.text(cell, x + 4, y + 6, { width: colWidths[i] - 8, align: i === 0 ? "center" : "left" });
        x += colWidths[i];
      });

      // Row border
      doc.strokeColor("#DDD9D0").lineWidth(0.5).moveTo(PAGE_MARGIN, y).lineTo(doc.page.width - PAGE_MARGIN, y).stroke();
      y += rowHeight;
    });
  }

  const totalPages = doc.bufferedPageRange().count;
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    writeFooter(doc, i + 1, totalPages);
  }

  return bufferFromPDF(doc);
}

interface OrgChartNode {
  id: string;
  name: string;
  role: string;
  department?: string;
  parentId?: string | null;
  level: number;
}

export async function generateOrgChartPDF(
  nodes: OrgChartNode[],
  options: PDFOptions
): Promise<Uint8Array> {
  const doc = new PDFDocument({
    margin: PAGE_MARGIN,
    size: "A4",
    bufferPages: true,
    info: {
      Title: options.title,
      Subject: "Diagram Alir Struktur SMENET UNTIRTA",
      Author: "Divisi IT SMENET UNTIRTA",
      Creator: "SMENET Digital Platform",
    },
  });

  writeHeader(doc, options);

  if (nodes.length === 0) {
    doc.fontSize(BODY_FONT_SIZE).font("Helvetica").fillColor("#42505C").text("Belum ada struktur organisasi.", { align: "center" });
  } else {
    const indentSize = 24;
    const nodeHeight = 28;
    const boxWidth = 220;
    const boxHeight = 24;
    const startX = PAGE_MARGIN + 20;
    let y = doc.y + 10;

    // Build hierarchy
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const childrenMap = new Map<string, string[]>();
    nodes.forEach((n) => {
      if (n.parentId) {
        const arr = childrenMap.get(n.parentId) ?? [];
        arr.push(n.id);
        childrenMap.set(n.parentId, arr);
      }
    });
    const rootNodes = nodes.filter((n) => !n.parentId);

    function drawNode(nodeId: string, depth: number) {
      const node = nodeMap.get(nodeId);
      if (!node) return;

      const x = startX + depth * indentSize;
      const needsNewPage = y > doc.page.height - PAGE_MARGIN - boxHeight - 10;
      if (needsNewPage) {
        doc.addPage();
        y = PAGE_MARGIN + 10;
      }

      // Draw connector from parent (except root)
      if (depth > 0) {
        const parentX = startX + (depth - 1) * indentSize + boxWidth;
        doc.strokeColor("#006AA6").lineWidth(1.5)
          .moveTo(parentX, y - 8)
          .lineTo(x, y - 8)
          .stroke();
      }

      // Draw box
      const isLead = node.role.toLowerCase().includes("ketua") || node.role.toLowerCase().includes("chairman");
      doc.rect(x, y, boxWidth, boxHeight).fill(isLead ? "#EAF4FA" : "#F3F1EB");
      doc.strokeColor(isLead ? "#006AA6" : "#C8C3B8").lineWidth(1).rect(x, y, boxWidth, boxHeight).stroke();

      // Draw text
      doc.fontSize(9).font("Helvetica-Bold").fillColor("#1A232B").text(node.name, x + 6, y + 3, { width: boxWidth - 12 });
      doc.fontSize(7).font("Helvetica").fillColor("#42505C").text(`${node.role}${node.department ? ` · ${node.department}` : ""}`, x + 6, y + 14, { width: boxWidth - 12 });

      y += nodeHeight + 6;

      const children = childrenMap.get(nodeId) ?? [];
      children.forEach((childId) => drawNode(childId, depth + 1));
    }

    rootNodes.forEach((root) => drawNode(root.id, 0));
  }

  const totalPages = doc.bufferedPageRange().count;
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    writeFooter(doc, i + 1, totalPages);
  }

  return bufferFromPDF(doc);
}
