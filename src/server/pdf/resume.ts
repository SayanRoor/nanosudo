// Renders the record of service ("послужной список", Art. 35 of the Labour Code of Kazakhstan)
// as an A4 PDF that follows the current official form (Annex 2 to Order No. 158 of 10.09.2021):
// sheet 1 — full name and 30x40 mm photo, the fields that apply and the employment table;
// sheet 2 — certificates with verification links, skills and the HR signature block.
// Inter is embedded from ./fonts because the built-in PDF fonts have no Cyrillic.
import path from "node:path";
import PDFDocument from "pdfkit";

import type { ResumeCertificate, ResumeData, ResumeEntry, ResumeField, ResumeLink } from "@/features/resume";
import type { TeamMemberId } from "@/features/team";

const PDF_DIR = path.join(process.cwd(), "src", "server", "pdf");
/** Portrait of each member in ./assets */
const PHOTO_FILE: Readonly<Record<TeamMemberId, string>> = { sayan: "sayan-roor.jpg", tore: "tore.jpg", alexander: "alexander.jpg", sandal: "sandal.jpg" };
const FONT = { regular: "Inter", semibold: "Inter-SemiBold", bold: "Inter-Bold" } as const;

const COLOR = { ink: "#07080A", text: "#2A2D33", muted: "#6B7078", accent: "#1F9A4C", paper: "#F4F4F1", line: "#D6D6D0" } as const;

const PAGE = { width: 595.28, height: 841.89, margin: 40, top: 30, bottom: 64 } as const;
const CONTENT_WIDTH = PAGE.width - PAGE.margin * 2;
const RIGHT = PAGE.margin + CONTENT_WIDTH;
/** Colour photo 30x40 mm, as the form requires (1 mm = 2.835 pt). */
const PHOTO = { width: 85, height: 113.4 } as const;
const FIELD = { label: 250, gap: 14 } as const;
const TABLE = { date: 66, pad: 6 } as const;
const POSITION_X = PAGE.margin + TABLE.pad + TABLE.date * 2;

type Doc = PDFKit.PDFDocument;
type Column = { readonly x: number; readonly width: number };

const FULL: Column = { x: PAGE.margin, width: CONTENT_WIDTH };
const VALUE_COL: Column = { x: PAGE.margin + FIELD.label + FIELD.gap, width: CONTENT_WIDTH - FIELD.label - FIELD.gap };

/** pdfkit has no glyph fallback, so typographic hyphens/spaces are normalized. */
function clean(text: string): string {
  return text.replace(/‑/g, "-").replace(/ /g, " ");
}

function registerFonts(doc: Doc): void {
  doc.registerFont(FONT.regular, path.join(PDF_DIR, "fonts", "Inter-Regular.ttf"));
  doc.registerFont(FONT.semibold, path.join(PDF_DIR, "fonts", "Inter-SemiBold.ttf"));
  doc.registerFont(FONT.bold, path.join(PDF_DIR, "fonts", "Inter-Bold.ttf"));
}

function hairline(doc: Doc, y: number, col: Column = FULL, color: string = COLOR.line): void {
  doc.moveTo(col.x, y).lineTo(col.x + col.width, y).lineWidth(0.6).strokeColor(color).stroke();
}

/** Small label in the muted colour; returns the y below it. */
function label(doc: Doc, text: string, col: Column, y: number, size = 7): number {
  doc.font(FONT.regular).fontSize(size).fillColor(COLOR.muted).text(clean(text), col.x, y, { width: col.width, lineGap: 0.8 });
  return doc.y;
}

function sectionTitle(doc: Doc, text: string, y: number): number {
  doc.font(FONT.bold).fontSize(8.2).fillColor(COLOR.accent).text(clean(text), PAGE.margin, y, { width: CONTENT_WIDTH, characterSpacing: 0.6 });
  const bottom = doc.y + 4;
  hairline(doc, bottom);
  return bottom;
}

/** Writes clickable links on one flowing line, separated by a middle dot. */
function linkLine(doc: Doc, links: readonly ResumeLink[], col: Column, y: number, color: string, prefix = ""): void {
  doc.fillColor(COLOR.muted).text(prefix, col.x, y, { width: col.width, continued: true, lineGap: 1.4 });
  links.forEach((link, index) => {
    if (index > 0) doc.fillColor(COLOR.muted).text("  ·  ", { continued: true, link: null });
    doc.fillColor(color).text(link.label, { continued: index < links.length - 1, link: link.url });
  });
}

/** Starts a new page when `needed` points do not fit above the footer area; returns the y to continue at. */
function ensureSpace(doc: Doc, y: number, needed: number): number {
  if (y + needed <= PAGE.height - PAGE.bottom) return y;
  doc.addPage();
  return PAGE.top + 6;
}

/** Title, full name (the form's first field) with role and contacts on the left, 30x40 mm photo on the right. */
function renderHeader(doc: Doc, data: ResumeData): number {
  const top = PAGE.top;
  const col: Column = { x: PAGE.margin, width: CONTENT_WIDTH - PHOTO.width - 20 };
  const photoX = RIGHT - PHOTO.width;
  doc.save();
  doc.rect(photoX, top, PHOTO.width, PHOTO.height).clip();
  doc.image(path.join(PDF_DIR, "assets", PHOTO_FILE[data.memberId]), photoX, top, { cover: [PHOTO.width, PHOTO.height], align: "center", valign: "center" });
  doc.restore();
  doc.font(FONT.bold).fontSize(11).fillColor(COLOR.accent).text(clean(data.labels.docTitle), col.x, top + 2, { width: col.width, characterSpacing: 0.8 });
  const nameField = data.personal[0];
  const nameY = label(doc, nameField?.label ?? "", col, doc.y + 12) + 2;
  doc.font(FONT.bold).fontSize(20).fillColor(COLOR.ink).text(clean(data.fullName), col.x, nameY, { width: col.width });
  doc.font(FONT.semibold).fontSize(10).fillColor(COLOR.text).text(clean(data.role), col.x, doc.y + 2, { width: col.width });
  renderSkillLine(doc, data.roleSkills, col.x, col.width);
  doc.font(FONT.regular).fontSize(8.2);
  linkLine(doc, data.links, col, doc.y + 6, COLOR.text);
  return Math.max(doc.y, top + PHOTO.height) + 10;
}

function fieldHeight(doc: Doc, field: ResumeField): number {
  doc.font(FONT.regular).fontSize(7);
  const labelHeight = doc.heightOfString(clean(field.label), { width: FIELD.label, lineGap: 0.8 });
  doc.font(FONT.semibold).fontSize(9);
  const valueHeight = doc.heightOfString(clean(field.value), { width: VALUE_COL.width });
  return Math.max(labelHeight, valueHeight) + 9;
}

/** One field of the form: bilingual label on the left, value on the right. */
function renderField(doc: Doc, field: ResumeField, top: number): number {
  const height = fieldHeight(doc, field);
  const y = ensureSpace(doc, top, height);
  label(doc, field.label, { x: PAGE.margin, width: FIELD.label }, y + 5);
  doc.font(FONT.semibold).fontSize(9).fillColor(COLOR.ink).text(clean(field.value), VALUE_COL.x, y + 4, { width: VALUE_COL.width });
  hairline(doc, y + height);
  return y + height;
}

function renderPersonal(doc: Doc, data: ResumeData, top: number): number {
  hairline(doc, top);
  let y = top;
  data.personal.slice(1).forEach((field) => {
    y = renderField(doc, field, y);
  });
  return y;
}

/** Skills of the whole career above the table; returns the y below them. */
function renderCareerSkills(doc: Doc, data: ResumeData, top: number): number {
  if (data.careerSkills.length === 0) return top;
  label(doc, data.labels.careerSkills, FULL, top + 6);
  renderSkillLine(doc, data.careerSkills, PAGE.margin, CONTENT_WIDTH);
  return doc.y + 6;
}

/** Two-level table head: "Date" over "hired / left", then the position column. */
function renderServiceHead(doc: Doc, data: ResumeData, top: number): number {
  const y = renderCareerSkills(doc, data, sectionTitle(doc, data.labels.sectionService, ensureSpace(doc, top, 150))) + 2;
  const x = PAGE.margin + TABLE.pad;
  const positionCol: Column = { x: POSITION_X, width: RIGHT - POSITION_X - TABLE.pad };
  doc.font(FONT.regular).fontSize(7);
  const height = Math.max(34, doc.heightOfString(clean(data.labels.colPosition), { width: positionCol.width }) + 12);
  doc.rect(PAGE.margin, y, CONTENT_WIDTH, height).fill(COLOR.paper);
  label(doc, data.labels.colDate, { x, width: TABLE.date * 2 - 8 }, y + 5);
  label(doc, data.labels.colHired, { x, width: TABLE.date - 8 }, y + 15);
  label(doc, data.labels.colLeft, { x: x + TABLE.date, width: TABLE.date - 8 }, y + 15);
  label(doc, data.labels.colPosition, positionCol, y + 5);
  return y + height;
}

function organizationText(entry: ResumeEntry): string {
  return entry.site ? `${entry.site.label}, ${entry.organization}` : entry.organization;
}

/** Skills on one line right under a job title; nothing when the list is empty. */
function renderSkillLine(doc: Doc, skills: readonly string[], x: number, width: number): void {
  if (skills.length === 0) return;
  doc.font(FONT.semibold).fontSize(8.5).fillColor(COLOR.accent).text(skills.join("  ·  "), x, doc.y + 2, { width });
}

/** Organization line; the employer's site, when given, is a link in front of it. */
function renderOrganization(doc: Doc, entry: ResumeEntry, y: number, width: number): void {
  doc.font(FONT.regular).fontSize(8.5);
  if (entry.site) {
    doc.fillColor(COLOR.accent).text(entry.site.label, POSITION_X, y, { width, link: entry.site.url, continued: true });
    doc.fillColor(COLOR.muted).text(`, ${clean(entry.organization)}`, { link: null, continued: false });
    return;
  }
  doc.fillColor(COLOR.muted).text(clean(entry.organization), POSITION_X, y, { width });
}

function serviceRowHeight(doc: Doc, entry: ResumeEntry): number {
  const width = RIGHT - POSITION_X - TABLE.pad;
  doc.font(FONT.regular).fontSize(8.5);
  const lines = [organizationText(entry), ...entry.points].map((text) => doc.heightOfString(clean(text), { width: width - 9 }) + 2.5);
  const sites = entry.sites ? doc.heightOfString(`${entry.sites.label}: ${entry.sites.links.map((link) => link.label).join("  ·  ")}`, { width: width - 9 }) + 8 : 0;
  const skills = entry.skills?.length ? 13 : 0;
  return 26 + skills + lines.reduce((sum, value) => sum + value, 0) + sites;
}

function renderServiceRow(doc: Doc, entry: ResumeEntry, top: number): number {
  const y = ensureSpace(doc, top, serviceRowHeight(doc, entry)) + 6;
  const x = PAGE.margin + TABLE.pad;
  const width = RIGHT - POSITION_X - TABLE.pad;
  doc.font(FONT.regular).fontSize(8.5).fillColor(COLOR.text).text(clean(entry.from), x, y + 0.6, { width: TABLE.date - 8 });
  doc.text(clean(entry.to), x + TABLE.date, y + 0.6, { width: TABLE.date - 8 });
  const datesBottom = doc.y;
  doc.font(FONT.semibold).fontSize(9.5).fillColor(COLOR.ink).text(clean(entry.title), POSITION_X, y, { width });
  renderSkillLine(doc, entry.skills ?? [], POSITION_X, width);
  renderOrganization(doc, entry, doc.y + 1.5, width);
  entry.points.forEach((point) => {
    const pointY = doc.y + 2.5;
    doc.circle(POSITION_X + 2, pointY + 4.6, 1).fill(COLOR.accent);
    doc.font(FONT.regular).fontSize(8.5).fillColor(COLOR.text).text(clean(point), POSITION_X + 9, pointY, { width: width - 9, lineGap: 1 });
  });
  if (entry.sites) {
    doc.font(FONT.regular).fontSize(8.5);
    linkLine(doc, entry.sites.links, { x: POSITION_X + 9, width: width - 9 }, doc.y + 3, COLOR.accent, `${clean(entry.sites.label)}:  `);
  }
  const bottom = Math.max(doc.y, datesBottom) + 6;
  hairline(doc, bottom);
  return bottom;
}

/** HR head block of the form: name line, then signature and date. */
function renderHrBlock(doc: Doc, data: ResumeData, top: number): void {
  const nameCol: Column = { x: PAGE.margin, width: 330 };
  let y = label(doc, data.labels.hrHead, FULL, ensureSpace(doc, top, 80), 7.5) + 16;
  hairline(doc, y, nameCol, COLOR.muted);
  y = label(doc, data.labels.hrName, nameCol, y + 3, 6.5) + 16;
  doc.font(FONT.regular).fontSize(8.5).fillColor(COLOR.text);
  doc.text(`${clean(data.labels.signature)} __________________   ${clean(data.labels.date)}`, PAGE.margin, y, { width: CONTENT_WIDTH });
}

function renderCertificate(doc: Doc, item: ResumeCertificate, index: number, top: number): number {
  const y = ensureSpace(doc, top, 44) + 6;
  const x = PAGE.margin + TABLE.pad + 20;
  const width = RIGHT - x - TABLE.pad;
  doc.font(FONT.regular).fontSize(8.5).fillColor(COLOR.muted).text(String(index + 1), PAGE.margin + TABLE.pad, y + 0.6, { width: 20 });
  doc.text(clean(item.meta), x, y + 0.6, { width, align: "right" });
  doc.font(FONT.semibold).fontSize(9.5).fillColor(COLOR.ink).text(clean(item.title), x, y, { width: width - 150 });
  doc.font(FONT.regular).fontSize(8.5).fillColor(item.url ? COLOR.accent : COLOR.text);
  doc.text(item.proof, x, doc.y + 2, { width, link: item.url ?? null });
  const bottom = doc.y + 6;
  hairline(doc, bottom);
  return bottom;
}

/** Additions to the form: certificates with verification links, professional skills, legal note. */
function renderAppendix(doc: Doc, data: ResumeData, top: number): void {
  // The additions always start on their own sheet so the certificate list is not split.
  let y = ensureSpace(doc, top, PAGE.height);
  if (data.certificates.length > 0) {
    y = sectionTitle(doc, data.labels.sectionCourses, y);
    data.certificates.forEach((item, index) => {
      y = renderCertificate(doc, item, index, y);
    });
    y += 16;
  }
  y = sectionTitle(doc, data.labels.sectionSkills, ensureSpace(doc, y, 110));
  doc.font(FONT.regular).fontSize(8.8).fillColor(COLOR.text).text(clean(data.skills.join("  ·  ")), PAGE.margin, y + 7, { width: CONTENT_WIDTH, lineGap: 2 });
  label(doc, data.labels.note, FULL, doc.y + 14, 7.2);
  // The record is signed once, at the end of the last sheet.
  renderHrBlock(doc, data, doc.y + 24);
}

/** Every sheet carries the page number and the place for the HR seal (note 2 of the form). */
function renderPageFooters(doc: Doc, data: ResumeData): void {
  const range = doc.bufferedPageRange();
  for (let index = 0; index < range.count; index += 1) {
    doc.switchToPage(range.start + index);
    label(doc, data.labels.stamp, { x: RIGHT - 130, width: 130 }, PAGE.height - 52, 7);
    doc.font(FONT.regular).fontSize(7.2).fillColor(COLOR.muted);
    doc.text(`${index + 1} / ${range.count}`, PAGE.margin, PAGE.height - 24, { width: 60, lineBreak: false });
    doc.text(clean(data.labels.footer), PAGE.margin + 60, PAGE.height - 24, {
      width: CONTENT_WIDTH - 60,
      align: "right",
      link: `https://nanosudo.com/${data.locale}/team#${data.memberId}`,
      lineBreak: false,
    });
  }
}

function renderBody(doc: Doc, data: ResumeData): void {
  let y = renderPersonal(doc, data, renderHeader(doc, data));
  y = renderServiceHead(doc, data, y + 16);
  data.service.forEach((entry) => {
    y = renderServiceRow(doc, entry, y);
  });
  renderAppendix(doc, data, y + 26);
  renderPageFooters(doc, data);
}

export async function generateResumePdf(data: ResumeData): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 0,
      bufferPages: true,
      info: { Title: `${clean(data.labels.docTitle)} — ${clean(data.fullName)}`, Author: "nanosudo.com" },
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
