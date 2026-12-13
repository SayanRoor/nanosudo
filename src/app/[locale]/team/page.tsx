// Server component wrapper: builds the localized team and renders the client UI.
import type { ReactElement } from "react";
import { getTranslations } from "next-intl/server";

import { buildTeam } from "@/features/team";
import { defaultLocale, locales, type Locale } from "@/i18n/config";
import TeamPage from "./_client";

export { generateMetadata } from "./page-metadata";

type TeamPageProps = { readonly params: Promise<{ readonly locale: string }> };

export default async function TeamPageServer({ params }: TeamPageProps): Promise<ReactElement> {
  const { locale: requested } = await params;
  const locale: Locale = locales.find((item) => item === requested) ?? defaultLocale;
  const t = await getTranslations({ locale });
  return <TeamPage team={buildTeam(locale, (key) => t(key as never))} />;
}
