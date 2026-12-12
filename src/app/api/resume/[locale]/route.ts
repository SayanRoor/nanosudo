// GET /api/resume/[locale] — localized one-page resume as a downloadable PDF.
// Prerendered at build time for every locale, so it is served as a static file.
import { NextResponse } from "next/server";
import { createTranslator } from "next-intl";
import { z } from "zod";

import { buildResumeData, getResumeFileName } from "@/features/resume";
import { locales } from "@/i18n/config";
import { generateResumePdf } from "@/server/pdf/resume";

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
  const { locale } = parsed.data;
  const messages = (await import(`../../../../../messages/${locale}.json`)).default as Record<string, unknown>;
  const t = createTranslator({ locale, messages });
  const pdf = await generateResumePdf(buildResumeData(locale, (key) => t(key as never)));

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${getResumeFileName(locale)}"`,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
