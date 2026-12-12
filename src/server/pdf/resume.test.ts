// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createTranslator } from "next-intl";

import { CAREER, CERTIFICATES, buildResumeData, type ResumeData } from "@/features/resume";
import { locales, type Locale } from "@/i18n/config";
import { generateResumePdf } from "./resume";

async function loadResume(locale: Locale): Promise<ResumeData> {
  const messages = (await import(`../../../messages/${locale}.json`)).default as Record<string, unknown>;
  const t = createTranslator({ locale, messages });
  return buildResumeData(locale, (key) => t(key as never));
}

function countPages(pdf: Buffer): number {
  return (pdf.toString("latin1").match(/\/Type \/Page\b/g) ?? []).length;
}

describe.each(locales)("record of service (%s)", (locale) => {
  it("has every translated field filled in", async () => {
    const data = await loadResume(locale);
    const texts = [
      data.fullName,
      data.role,
      ...Object.values(data.labels),
      ...data.skills,
      ...data.personal.flatMap((field) => [field.label, field.value]),
      ...data.certificates.flatMap((item) => [item.title, item.meta, item.proof]),
      ...data.service.flatMap((item) => [item.from, item.to, item.title, item.organization, ...item.points]),
    ];
    texts.forEach((text) => {
      expect(text.trim()).not.toBe("");
      expect(text).not.toMatch(/^(about|home|cases)\./);
    });
  });

  it("lists every position in chronological order, oldest first", async () => {
    const data = await loadResume(locale);
    expect(data.service).toHaveLength(CAREER.length);
    expect(data.service[0]?.from).toBe("08.2017");
    expect(data.service.at(-1)?.from).toBe("10.2024");
    expect(data.service.at(-1)?.sites?.links.length).toBeGreaterThan(0);
  });

  it("lists only filled-in fields and no personal identifiers", async () => {
    const data = await loadResume(locale);
    expect(data.personal).toHaveLength(6);
    data.personal.forEach((field) => {
      expect(field.value.trim()).not.toMatch(/^[-—]?$/);
      expect(field.label).not.toMatch(/ИИН|IIN|рождения|birth/i);
    });
  });

  it("gives every certificate a verification link or a number", async () => {
    const data = await loadResume(locale);
    expect(data.certificates).toHaveLength(CERTIFICATES.length);
    data.certificates.forEach((certificate) => {
      expect(certificate.url ?? certificate.proof).toMatch(/\S/);
      if (certificate.url) expect(certificate.url).toMatch(/^https:\/\/(ude\.my|stepik\.org|coursera\.org)\//);
    });
  });

  it("renders a valid two-page PDF", async () => {
    const pdf = await generateResumePdf(await loadResume(locale));
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(countPages(pdf)).toBe(2);
  });
});
