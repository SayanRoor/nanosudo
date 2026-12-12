// Renders the one-page A4 resume PDF (sidebar + main column) with pdfkit.
// Inter is embedded from ./fonts because the built-in PDF fonts have no Cyrillic.
import path from "node:path";
import PDFDocument from "pdfkit";

import type { ResumeData, ResumeEntry } from "@/features/resume";

const FONT_DIR = path.join(process.cwd(), "src", "server", "pdf", "fonts");
const FONT = { regular: "Inter", semibold: "Inter-SemiBold", bold: "Inter-Bold" } as const;

const COLOR = { ink: "#07080A", text: "#2A2D33", muted: "#6B7078", accent: "#1F9A4C", paper: "#F4F4F1", line: "#DADAD5" } as const;

const PAGE = { width: 595.28, height: 841.89 } as const;
const SIDEBAR = { x: 30, width: 150, fill: 210 } as const;
const MAIN = { x: 238, width: 327 } as const;
const TOP = 40;

type Doc = PDFKit.PDFDocument;
type Column = { readonly x: number; readonly width: number };

/** pdfkit has no glyph fallback, so typographic hyphens/spaces are normalized. */
function clean(text: string): string {
  return text.replace(/‑/g, "-").replace(/ /g, " ");
}

function registerFonts(doc: Doc): void {
  doc.registerFont(FONT.regular, path.join(FONT_DIR, "Inter-Regular.ttf"));
  doc.registerFont(FONT.semibold, path.join(FONT_DIR, "Inter-SemiBold.ttf"));
  doc.registerFont(FONT.bold, path.join(FONT_DIR, "Inter-Bold.ttf"));
}

function sectionTitle(doc: Doc, title: string, col: Column): void {
  doc.moveDown(0.9);
  doc.font(FONT.bold).fontSize(7.5).fillColor(COLOR.accent);
  doc.text(clean(title).toUpperCase(), col.x, doc.y, { width: col.width, characterSpacing: 1.4 });
  const y = doc.y + 3;
  doc.moveTo(col.x, y).lineTo(col.x + col.width, y).lineWidth(0.6).strokeColor(COLOR.line).stroke();
  doc.y = y + 7;
}

function paragraph(doc: Doc, text: string, col: Column, size = 9): void {
  doc.font(FONT.regular).fontSize(size).fillColor(COLOR.text);
  doc.text(clean(text), col.x, doc.y, { width: col.width, lineGap: 1.6 });
}

function drawMark(doc: Doc, cx: number, cy: number, half: number): void {
  doc.save();
  doc.rotate(45, { origin: [cx, cy] });
  doc.roundedRect(cx - half, cy - half, half * 2, half * 2, half * 0.32).fill(COLOR.accent);
  doc.restore();
  doc.font(FONT.bold).fontSize(half * 1.15).fillColor("#FFFFFF");
  doc.text("N", cx - half, cy - half * 0.72, { width: half * 2, align: "center" });
}

function renderSidebarHeader(doc: Doc, data: ResumeData): void {
  doc.rect(0, 0, SIDEBAR.fill, PAGE.height).fill(COLOR.paper);
  drawMark(doc, SIDEBAR.x + 17, TOP + 17, 12);
  doc.font(FONT.bold).fontSize(8).fillColor(COLOR.ink);
  doc.text("NANO SUDO", SIDEBAR.x + 42, TOP + 6, { characterSpacing: 1.6 });
  doc.font(FONT.regular).fontSize(7.5).fillColor(COLOR.muted);
  doc.text("nanosudo.com", SIDEBAR.x + 42, TOP + 18, { link: "https://nanosudo.com" });
  doc.y = TOP + 44;
  sectionTitle(doc, data.titles.contacts, SIDEBAR);
  paragraph(doc, data.location, SIDEBAR, 8.5);
  data.links.forEach((link) => {
    doc.moveDown(0.25);
    doc.font(FONT.regular).fontSize(8.5).fillColor(COLOR.text);
    doc.text(link.label, SIDEBAR.x, doc.y, { width: SIDEBAR.width, link: link.url });
  });
}

function renderSidebarBody(doc: Doc, data: ResumeData): void {
  sectionTitle(doc, data.titles.skills, SIDEBAR);
  data.skills.forEach((group, index) => {
    if (index > 0) doc.moveDown(0.5);
    doc.font(FONT.semibold).fontSize(8.5).fillColor(COLOR.ink);
    doc.text(clean(group.title), SIDEBAR.x, doc.y, { width: SIDEBAR.width });
    doc.moveDown(0.15);
    paragraph(doc, group.items.join(" · "), SIDEBAR, 8.5);
  });
  sectionTitle(doc, data.titles.education, SIDEBAR);
  data.education.forEach((item, index) => {
    if (index > 0) doc.moveDown(0.6);
    doc.font(FONT.semibold).fontSize(8.5).fillColor(COLOR.ink);
    doc.text(clean(item.title), SIDEBAR.x, doc.y, { width: SIDEBAR.width });
    doc.font(FONT.regular).fontSize(8).fillColor(COLOR.muted);
    doc.text(`${item.period} · ${clean(item.subtitle ?? "")}`, SIDEBAR.x, doc.y + 1.5, { width: SIDEBAR.width, lineGap: 1 });
    doc.text(clean(item.description), SIDEBAR.x, doc.y + 1, { width: SIDEBAR.width, lineGap: 1 });
  });
}

function renderEntry(doc: Doc, entry: ResumeEntry): void {
  const y = doc.y;
  doc.font(FONT.regular).fontSize(8.5).fillColor(COLOR.muted);
  doc.text(clean(entry.period), MAIN.x, y + 0.8, { width: MAIN.width, align: "right" });
  doc.font(FONT.semibold).fontSize(10).fillColor(COLOR.ink);
  doc.text(clean(entry.title), MAIN.x, y, { width: MAIN.width - 120 });
  doc.moveDown(0.2);
  paragraph(doc, entry.description, MAIN);
  doc.moveDown(0.65);
}

function renderMain(doc: Doc, data: ResumeData): void {
  doc.font(FONT.bold).fontSize(27).fillColor(COLOR.ink).text(data.name, MAIN.x, TOP - 4, { width: MAIN.width });
  doc.font(FONT.semibold).fontSize(10).fillColor(COLOR.accent).text(clean(data.role), MAIN.x, doc.y + 2, { width: MAIN.width });
  doc.moveDown(0.3);
  sectionTitle(doc, data.titles.summary, MAIN);
  paragraph(doc, data.summary, MAIN);
  sectionTitle(doc, data.titles.experience, MAIN);
  data.experience.forEach((entry) => renderEntry(doc, entry));
  doc.font(FONT.semibold).fontSize(10).fillColor(COLOR.ink).text(clean(data.titles.background), MAIN.x, doc.y, { width: MAIN.width });
  doc.moveDown(0.2);
  paragraph(doc, data.background, MAIN);
  sectionTitle(doc, data.titles.projects, MAIN);
  data.projects.forEach((project) => {
    doc.font(FONT.semibold).fontSize(9).fillColor(COLOR.ink).text(clean(project.title), MAIN.x, doc.y, { width: MAIN.width });
    doc.moveDown(0.1);
    paragraph(doc, project.description, MAIN, 8.5);
    doc.moveDown(0.45);
  });
}

function renderFooter(doc: Doc, data: ResumeData): void {
  doc.font(FONT.regular).fontSize(7.5).fillColor(COLOR.muted);
  doc.text(clean(data.footer), MAIN.x, PAGE.height - 34, {
    width: MAIN.width,
    align: "right",
    link: `https://nanosudo.com/${data.locale}/about`,
    lineBreak: false,
  });
}

export async function generateResumePdf(data: ResumeData): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 0,
      info: { Title: `${data.name} — ${clean(data.role)}`, Author: data.name, Subject: "Resume" },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk) => chunks.push(chunk as Buffer));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", (error) => reject(error));

    registerFonts(doc);
    renderSidebarHeader(doc, data);
    renderSidebarBody(doc, data);
    renderMain(doc, data);
    renderFooter(doc, data);
    doc.end();
  });
}
