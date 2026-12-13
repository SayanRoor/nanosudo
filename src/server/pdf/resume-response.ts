// Builds the HTTP response with a team member's record-of-service PDF for a locale and organization.
import { createTranslator } from "next-intl";

import { buildResumeData, getResumeFileName, type ResumeOrg } from "@/features/resume";
import { buildTeamMember, type TeamMemberId } from "@/features/team";
import type { Locale } from "@/i18n/config";
import { generateResumePdf } from "./resume";

export async function createResumeResponse(locale: Locale, org: ResumeOrg, memberId: TeamMemberId = "sayan"): Promise<Response> {
  const messages = (await import(`../../../messages/${locale}.json`)).default as Record<string, unknown>;
  const translator = createTranslator({ locale, messages });
  const t = (key: string): string => translator(key as never);
  const member = buildTeamMember(locale, t, memberId);
  const pdf = await generateResumePdf(buildResumeData(locale, t, org, member));

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${getResumeFileName(locale, org, member.fileSlug)}"`,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
