// GET /api/resume/[locale] — record of service as a PDF in the default (sole proprietorship) version.
// Kept for links published before the per-organization versions existed.
import { NextResponse } from "next/server";
import { z } from "zod";

import { DEFAULT_RESUME_ORG } from "@/features/resume";
import { locales } from "@/i18n/config";
import { createResumeResponse } from "@/server/pdf/resume-response";

export const dynamic = "force-static";
export const dynamicParams = false;

const paramsSchema = z.object({ locale: z.enum(locales) });

type RouteContext = { readonly params: Promise<{ readonly locale: string }> };

export function generateStaticParams(): { locale: string }[] {
  return locales.map((locale) => ({ locale }));
}

export async function GET(_request: Request, context: RouteContext): Promise<Response> {
  const parsed = paramsSchema.safeParse(await context.params);
  if (!parsed.success) {
    return NextResponse.json({ error: "Unknown locale" }, { status: 404 });
  }
  return createResumeResponse(parsed.data.locale, DEFAULT_RESUME_ORG);
}
