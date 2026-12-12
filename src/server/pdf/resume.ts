// Renders the record of service ("послужной список", Art. 35 of the Labour Code of Kazakhstan)
// as a one-page A4 PDF: person header, numbered employment table, education, skills, signature block.
// Inter is embedded from ./fonts because the built-in PDF fonts have no Cyrillic.
import path from "node:path";
import PDFDocument from "pdfkit";

import type { ResumeData, ResumeEntry } from "@/features/resume";

const PDF_DIR = path.join(process.cwd(), "src", "server", "pdf");
const PHOTO_PATH = path.join(PDF_DIR, "assets", "sayan-roor.jpg");
const FONT = { regular: "Inter", semibold: "Inter-SemiBold", bold: "Inter-Bold" } as const;

const COLOR = { ink: "#07080A", text: "#2A2D33", muted: "#6B7078", accent: "#1F9A4C", paper: "#F4F4F1", line: "#D6D6D0" } as const;

const PAGE = { width: 595.28, height: 841.89, margin: 40 } as const;
const CONTENT_WIDTH = PAGE.width - PAGE.margin * 2;
const TABLE = { no: 22, period: 104 } as const;
const PHOTO = { width: 76, height: 95 } as const;

type Doc = PDFKit.PDFDocument;
type Column = { readonly x: number; readonly width: number };

const FULL: Column = { x: PAGE.margin, width: CONTENT_WIDTH };

/** pdfkit has no glyph fallback, so typographic hyphens/spaces are normalized. */
function clean(text: string): string {
  return text.replace(/‑/g, "-").replace(/ /g, " ");
}

function registerFonts(doc: Doc): void {
  doc.registerFont(FONT.regular, path.join(PDF_DIR, "fonts", "Inter-Regular.ttf"));
  doc.registerFont(FONT.semibold, path.join(PDF_DIR, "fonts", "Inter-SemiBold.ttf"));
  doc.registerFont(FONT.bold, path.join(PDF_DIR, "fonts", "Inter-Bold.ttf"));
}

function hairline(doc: Doc, y: number, col: Column = FULL): void {
  doc.moveTo(col.x, y).lineTo(col.x + col.width, y).lineWidth(0.6).strokeColor(COLOR.line).stroke();
}

function caps(doc: Doc, text: string, col: Column, y: number, color: string = COLOR.accent): void {
  doc.font(FONT.bold).fontSize(7.2).fillColor(color);
  doc.text(clean(text).toUpperCase(), col.x, y, { width: col.width, characterSpacing: 1.3 });
}

function drawMark(doc: Doc, cx: number, cy: number, half: number): void {
  doc.save();
  doc.rotate(45, { origin: [cx, cy] });
  doc.roundedRect(cx - half, cy - half, half * 2, half * 2, half * 0.32).fill(COLOR.accent);
  doc.restore();
  doc.font(FONT.bold).fontSize(half * 1.15).fillColor("#FFFFFF");
  doc.text("N", cx - half, cy - half * 0.72, { width: half * 2, align: "center" });
}

function renderTopBar(doc: Doc, data: ResumeData): void {
  drawMark(doc, PAGE.margin + 11, 36, 8.5);
  doc.font(FONT.bold).fontSize(8).fillColor(COLOR.ink).text("NANO SUDO", PAGE.margin + 28, 31.5, { characterSpacing: 1.6 });
  doc.font(FONT.regular).fontSize(7.5).fillColor(COLOR.muted);
  doc.text("nanosudo.com", PAGE.margin, 32, { width: CONTENT_WIDTH, align: "right", link: "https://nanosudo.com" });
  hairline(doc, 54);
  doc.y = 72;
  void data;
}

function renderPerson(doc: Doc, data: ResumeData): void {
  const top = doc.y;
  const col: Column = { x: PAGE.margin + PHOTO.width + 18, width: CONTENT_WIDTH - PHOTO.width - 18 };
  doc.save();
  doc.roundedRect(PAGE.margin, top, PHOTO.width, PHOTO.height, 8).clip();
  doc.image(PHOTO_PATH, PAGE.margin, top, { width: PHOTO.width, height: PHOTO.height });
  doc.restore();
  caps(doc, data.labels.docTitle, col, top + 1);
  doc.font(FONT.regular).fontSize(7.8).fillColor(COLOR.muted).text(clean(data.labels.docSubtitle), col.x, doc.y + 2, { width: col.width });
  doc.font(FONT.bold).fontSize(21).fillColor(COLOR.ink).text(clean(data.fullName), col.x, doc.y + 7, { width: col.width });
  doc.font(FONT.semibold).fontSize(10).fillColor(COLOR.accent).text(clean(data.role), col.x, doc.y + 2, { width: col.width });
  doc.font(FONT.regular).fontSize(8.5).fillColor(COLOR.text).text(clean(data.location), col.x, doc.y + 5, { width: col.width });
  doc.fontSize(8.2).text("", col.x, doc.y + 2.5, { width: col.width, continued: true });
  data.links.forEach((link, index) => {
    if (index > 0) doc.fillColor(COLOR.muted).text("  ·  ", { continued: true, link: null });
    doc.fillColor(COLOR.text).text(link.label, { continued: true, link: link.url });
  });
  doc.text("", { continued: false, link: null });
  doc.y = Math.max(doc.y, top + PHOTO.height) + 20;
}

function renderServiceHead(doc: Doc, data: ResumeData): number {
  caps(doc, data.labels.serviceTitle, FULL, doc.y);
  const y = doc.y + 6;
  doc.rect(PAGE.margin, y, CONTENT_WIDTH, 17).fill(COLOR.paper);
  const headY = y + 5.5;
  caps(doc, data.labels.colNo, { x: PAGE.margin + 6, width: TABLE.no }, headY, COLOR.muted);
  caps(doc, data.labels.colPeriod, { x: PAGE.margin + 6 + TABLE.no, width: TABLE.period }, headY, COLOR.muted);
  const x = PAGE.margin + 6 + TABLE.no + TABLE.period;
  caps(doc, data.labels.colPosition, { x, width: PAGE.margin + CONTENT_WIDTH - x }, headY, COLOR.muted);
  return y + 17;
}

function renderServiceRow(doc: Doc, entry: ResumeEntry, index: number, top: number): number {
  const y = top + 7;
  const x = PAGE.margin + 6 + TABLE.no + TABLE.period;
  const width = PAGE.margin + CONTENT_WIDTH - x - 4;
  doc.font(FONT.regular).fontSize(8.5).fillColor(COLOR.muted).text(String(index + 1), PAGE.margin + 6, y + 0.6, { width: TABLE.no });
  doc.fillColor(COLOR.text).text(clean(entry.period), PAGE.margin + 6 + TABLE.no, y + 0.6, { width: TABLE.period });
  doc.font(FONT.semibold).fontSize(9.5).fillColor(COLOR.ink).text(clean(entry.title), x, y, { width });
  doc.font(FONT.regular).fontSize(8.5).fillColor(COLOR.muted).text(clean(entry.organization), x, doc.y + 1.5, { width });
  entry.points.forEach((point) => {
    const pointY = doc.y + 2.5;
    doc.circle(x + 2, pointY + 4.6, 1).fill(COLOR.accent);
    doc.font(FONT.regular).fontSize(8.5).fillColor(COLOR.text).text(clean(point), x + 9, pointY, { width: width - 9, lineGap: 1 });
  });
  const bottom = doc.y + 7;
  hairline(doc, bottom);
  return bottom;
}

function renderEducation(doc: Doc, data: ResumeData, col: Column, top: number): number {
  caps(doc, data.labels.educationTitle, col, top);
  doc.y += 6;
  data.education.forEach((item) => {
    doc.font(FONT.regular).fontSize(8).fillColor(COLOR.muted).text(clean(item.period), col.x, doc.y, { width: col.width });
    doc.font(FONT.semibold).fontSize(9).fillColor(COLOR.ink).text(clean(item.title), col.x, doc.y + 1.5, { width: col.width });
    doc.font(FONT.regular).fontSize(8.5).fillColor(COLOR.text).text(clean(item.organization), col.x, doc.y + 1.5, { width: col.width });
    doc.fillColor(COLOR.muted).text(clean(item.points.join(" · ")), col.x, doc.y + 1, { width: col.width });
    doc.y += 8;
  });
  return doc.y;
}

function renderSkills(doc: Doc, data: ResumeData, col: Column, top: number): number {
  caps(doc, data.labels.skillsTitle, col, top);
  doc.font(FONT.regular).fontSize(8.5).fillColor(COLOR.text);
  doc.text(clean(data.skills.join("  ·  ")), col.x, doc.y + 6, { width: col.width, lineGap: 2.2 });
  caps(doc, data.labels.languagesTitle, col, doc.y + 12);
  doc.font(FONT.regular).fontSize(8.5).fillColor(COLOR.text);
  doc.text(clean(data.languages.join("  ·  ")), col.x, doc.y + 6, { width: col.width });
  return doc.y;
}

function renderSignature(doc: Doc, data: ResumeData): void {
  const y = PAGE.height - 118;
  doc.font(FONT.regular).fontSize(7.5).fillColor(COLOR.muted).text(clean(data.labels.note), PAGE.margin, y, { width: CONTENT_WIDTH, lineGap: 1.4 });
  const lineY = PAGE.height - 62;
  const slots: readonly (readonly [string, number, number])[] = [
    [data.labels.signature, PAGE.margin, 190],
    [data.labels.date, PAGE.margin + 215, 120],
  ];
  slots.forEach(([label, x, width]) => {
    doc.moveTo(x, lineY).lineTo(x + width, lineY).lineWidth(0.6).strokeColor(COLOR.muted).stroke();
    doc.font(FONT.regular).fontSize(7.5).fillColor(COLOR.muted).text(clean(label), x, lineY + 4, { width });
  });
  doc.text(clean(data.labels.stamp), PAGE.margin + 370, lineY - 8, { width: 60 });
  doc.text(clean(data.labels.footer), PAGE.margin, PAGE.height - 30, {
    width: CONTENT_WIDTH,
    align: "right",
    link: `https://nanosudo.com/${data.locale}/about`,
    lineBreak: false,
  });
}

function renderBody(doc: Doc, data: ResumeData): void {
  renderTopBar(doc, data);
  renderPerson(doc, data);
  let y = renderServiceHead(doc, data);
  data.service.forEach((entry, index) => {
    y = renderServiceRow(doc, entry, index, y);
  });
  const gap = 28;
  const left: Column = { x: PAGE.margin, width: (CONTENT_WIDTH - gap) / 2 };
  const right: Column = { x: left.x + left.width + gap, width: left.width };
  renderEducation(doc, data, left, y + 20);
  renderSkills(doc, data, right, y + 20);
  renderSignature(doc, data);
}

export async function generateResumePdf(data: ResumeData): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 0,
      info: { Title: `${clean(data.labels.docTitle)} — ${clean(data.fullName)}`, Author: "Sayan Roor", Subject: clean(data.labels.docSubtitle) },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk) => chunks.push(chunk as Buffer));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", (error) => reject(error));

    registerFonts(doc);
    renderBody(doc, data);
    doc.end();
  });
}
