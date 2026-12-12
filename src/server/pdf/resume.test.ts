// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createTranslator } from "next-intl";

import { CAREER, buildResumeData, type ResumeData } from "@/features/resume";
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
      data.location,
      ...Object.values(data.labels),
      ...data.skills,
      ...data.languages,
      ...[...data.service, ...data.education].flatMap((item) => [item.title, item.organization, ...item.points]),
    ];
    texts.forEach((text) => {
      expect(text.trim()).not.toBe("");
      expect(text).not.toMatch(/^(about|home|cases)\./);
    });
  });

  it("lists every position in chronological order, oldest first", async () => {
    const data = await loadResume(locale);
    expect(data.service).toHaveLength(CAREER.length);
    expect(data.service[0]?.period.startsWith("08.2017")).toBe(true);
    expect(data.service.at(-1)?.period.startsWith("10.2025")).toBe(true);
  });

  it("renders a valid PDF that fits on one page", async () => {
    const pdf = await generateResumePdf(await loadResume(locale));
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(countPages(pdf)).toBe(1);
  });
});
