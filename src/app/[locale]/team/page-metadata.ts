import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { generateMetadata as generateBaseMetadata } from '@/lib/metadata';
import { routing } from '@/i18n/routing';

type TeamPageMetadataProps = {
  readonly params: Promise<{ readonly locale: string }>;
};

export async function generateMetadata({ params }: TeamPageMetadataProps): Promise<Metadata> {
  const { locale } = await params;
  
  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    return generateBaseMetadata();
  }

  const t = await getTranslations({ locale });

  return generateBaseMetadata({
    title: t('team.meta.title'),
    description: t('team.meta.description'),
    locale,
    url: `https://nanosudo.com/${locale}/team`,
    keywords: [
      'full-stack разработчик казахстан',
      'опытный веб-разработчик алматы',
      'разработчик next.js казахстан',
      'ии-эксперт казахстан',
      'команда разработчиков казахстан',
      'инженер данных казахстан',
    ],
  });
}

