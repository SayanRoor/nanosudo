// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createTranslator } from "next-intl";

import { RESUME_PROJECT_IDS, buildResumeData } from "@/features/resume";
import { locales, type Locale } from "@/i18n/config";
import { generateResumePdf } from "./resume";

async function loadResume(locale: Locale): Promise<ReturnType<typeof buildResumeData>> {
  const messages = (await import(`../../../messages/${locale}.json`)).default as Record<string, unknown>;
  const t = createTranslator({ locale, messages });
  return buildResumeData(locale, (key) => t(key as never));
}

function countPages(pdf: Buffer): number {
  return (pdf.toString("latin1").match(/\/Type \/Page\b/g) ?? []).length;
}

describe.each(locales)("resume (%s)", (locale) => {
  it("has every translated field filled in", async () => {
    const data = await loadResume(locale);
    const texts = [
      data.role,
      data.summary,
      data.background,
      data.footer,
      ...Object.values(data.titles),
      ...data.experience.flatMap((item) => [item.title, item.description]),
      ...data.education.flatMap((item) => [item.title, item.subtitle ?? "", item.description]),
      ...data.projects.flatMap((item) => [item.title, item.description]),
    ];
    expect(data.projects).toHaveLength(RESUME_PROJECT_IDS.length);
    texts.forEach((text) => {
      expect(text.trim()).not.toBe("");
      expect(text).not.toMatch(/^(about|home|cases)\./);
    });
  });

  it("renders a valid PDF that fits on one page", async () => {
    const pdf = await generateResumePdf(await loadResume(locale));
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(countPages(pdf)).toBe(1);
  });
});
