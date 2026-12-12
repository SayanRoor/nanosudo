// GET /api/resume/[locale]/[org] — record of service as a PDF for one organization
// (too = LLP, ip = sole proprietorship). Prerendered at build time for every combination.
import { NextResponse } from "next/server";
import { z } from "zod";

import { RESUME_ORGS } from "@/features/resume";
import { locales } from "@/i18n/config";
import { createResumeResponse } from "@/server/pdf/resume-response";

export const dynamic = "force-static";
export const dynamicParams = false;

const paramsSchema = z.object({ locale: z.enum(locales), org: z.enum(RESUME_ORGS) });

type RouteContext = { readonly params: Promise<{ readonly locale: string; readonly org: string }> };

export function generateStaticParams(): { locale: string; org: string }[] {
  return locales.flatMap((locale) => RESUME_ORGS.map((org) => ({ locale, org })));
}

export async function GET(_request: Request, context: RouteContext): Promise<Response> {
  const parsed = paramsSchema.safeParse(await context.params);
  if (!parsed.success) {
    return NextResponse.json({ error: "Unknown locale or organization" }, { status: 404 });
  }
  return createResumeResponse(parsed.data.locale, parsed.data.org);
}
