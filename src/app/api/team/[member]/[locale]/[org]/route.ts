// GET /api/team/[member]/[locale]/[org] — a team member's record of service as a PDF for one
// organization (too = LLP, ip = sole proprietorship). Prerendered at build time for every combination.
import { NextResponse } from "next/server";
import { z } from "zod";

import { RESUME_ORGS } from "@/features/resume";
import { TEAM_MEMBER_IDS } from "@/features/team";
import { locales } from "@/i18n/config";
import { createResumeResponse } from "@/server/pdf/resume-response";

export const dynamic = "force-static";
export const dynamicParams = false;

const paramsSchema = z.object({ member: z.enum(TEAM_MEMBER_IDS), locale: z.enum(locales), org: z.enum(RESUME_ORGS) });

type RouteParams = { member: string; locale: string; org: string };
type RouteContext = { readonly params: Promise<Readonly<RouteParams>> };

export function generateStaticParams(): RouteParams[] {
  return TEAM_MEMBER_IDS.flatMap((member) => locales.flatMap((locale) => RESUME_ORGS.map((org) => ({ member, locale, org }))));
}

export async function GET(_request: Request, context: RouteContext): Promise<Response> {
  const parsed = paramsSchema.safeParse(await context.params);
  if (!parsed.success) {
    return NextResponse.json({ error: "Unknown member, locale or organization" }, { status: 404 });
  }
  return createResumeResponse(parsed.data.locale, parsed.data.org, parsed.data.member);
}
