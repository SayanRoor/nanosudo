// Builds the HTTP response with the record-of-service PDF for a locale and organization.
import { createTranslator } from "next-intl";

import { buildResumeData, getResumeFileName, type ResumeOrg } from "@/features/resume";
import type { Locale } from "@/i18n/config";
import { generateResumePdf } from "./resume";

export async function createResumeResponse(locale: Locale, org: ResumeOrg): Promise<Response> {
  const messages = (await import(`../../../messages/${locale}.json`)).default as Record<string, unknown>;
  const t = createTranslator({ locale, messages });
  const pdf = await generateResumePdf(buildResumeData(locale, (key) => t(key as never), org));

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${getResumeFileName(locale, org)}"`,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
