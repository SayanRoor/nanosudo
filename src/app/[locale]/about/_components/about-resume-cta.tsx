"use client";

// Closing band: download the PDF resume in the current or another language.
import type { ReactElement } from "react";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { FileText } from "lucide-react";

import { Container } from "@/components/layout/container";
import { getResumeFileName, getResumeHref } from "@/features/resume";
import { localeNames, locales, type Locale } from "@/i18n/config";
import { fadeInUp, getViewportSettings } from "../../_home/animations";
import { ResumeDownloadLink } from "./resume-download-link";

function OtherLanguages({ current, label }: { readonly current: Locale; readonly label: string }): ReactElement {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
      {label}
      {locales
        .filter((locale) => locale !== current)
        .map((locale) => (
          <a
            key={locale}
            href={getResumeHref(locale)}
            download={getResumeFileName(locale)}
            hrefLang={locale}
            lang={locale}
            type="application/pdf"
            className="font-medium underline-offset-4 hover:underline"
          >
            {localeNames[locale]}
          </a>
        ))}
    </p>
  );
}

export function AboutResumeCta(): ReactElement {
  const t = useTranslations("about.resume");
  const locale = useLocale() as Locale;
  return (
    <section id="resume" className="scroll-mt-28 border-t border-border/60 py-section">
      <Container className="max-w-5xl">
        <motion.div
          className="flex flex-col gap-8 rounded-3xl border-2 border-accent/40 bg-linear-to-br from-accent/10 via-accent/5 to-surface/40 p-8 shadow-soft md:flex-row md:items-center md:justify-between md:p-12"
          initial="initial"
          whileInView="animate"
          viewport={getViewportSettings(0.2)}
          variants={fadeInUp}
        >
          <div className="flex items-start gap-5">
            <div className="shrink-0 rounded-xl bg-accent p-3">
              <FileText className="h-7 w-7 text-accent-foreground" aria-hidden="true" />
            </div>
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{t("label")}</p>
              <h2 className="font-heading text-2xl md:text-3xl">{t("title")}</h2>
              <p className="max-w-xl leading-relaxed text-muted-foreground">{t("description")}</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-4 md:items-end">
            <ResumeDownloadLink locale={locale} label={t("download")} className="px-8 py-4 text-base" />
            <p className="text-xs text-muted-foreground">{t("meta")}</p>
            <OtherLanguages current={locale} label={t("otherLanguages")} />
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
