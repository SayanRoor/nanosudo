"use client";

// Résumé body: employment history, education with diploma previews, skills and languages.
import type { ReactElement } from "react";
import { useTranslations } from "next-intl";
import { ExternalLink } from "lucide-react";

import {
  CAREER,
  EDUCATION,
  EXTRA_SKILL_KEYS,
  LANGUAGE_KEYS,
  TECH_SKILLS,
  formatPeriod,
  getCareerPointKeys,
  type CareerItem,
} from "@/features/resume";
import { DocumentViewer } from "../document-viewer";
import { ResumeLabel } from "./about-profile";

const UNIVERSITY_URL = "https://ku.edu.kz/";
const DIPLOMA_SIZE = { width: 1800, height: 1272 } as const;
const PERIOD_CLASS = "font-mono text-xs tracking-wide text-muted-foreground";
const CHIP_CLASS = "rounded-full border border-border/60 bg-surface/60 px-3 py-1.5 text-sm text-foreground";

function CareerRow({ item }: { readonly item: CareerItem }): ReactElement {
  const t = useTranslations("about.career");
  return (
    <li className="grid gap-x-8 gap-y-2 border-b border-border/60 py-6 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[150px_1fr]">
      <p className={`${PERIOD_CLASS} sm:pt-1`}>{formatPeriod(item.from, item.to, t("present"))}</p>
      <div className="space-y-1.5">
        <h3 className="font-heading text-lg normal-case leading-snug">{t(`${item.id}.title`)}</h3>
        <p className="text-muted-foreground">{t(`${item.id}.org`)}</p>
        {item.points > 0 ? (
          <ul className="space-y-1 pt-1.5">
            {getCareerPointKeys(item).map((key) => (
              <li key={key} className="relative pl-5 text-sm leading-relaxed text-foreground/90">
                <span aria-hidden="true" className="absolute left-0 top-[0.65em] h-1.5 w-1.5 rounded-full border border-accent" />
                {t(`${item.id}.${key}`)}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  );
}

function EducationList(): ReactElement {
  const t = useTranslations("about.education");
  return (
    <section className="space-y-5">
      <ResumeLabel>{t("label")}</ResumeLabel>
      <ul className="space-y-6">
        {EDUCATION.map(({ id, from, to }) => (
          <li key={id} className="space-y-1.5">
            <p className={PERIOD_CLASS}>{formatPeriod(from, to, "")}</p>
            <h3 className="font-heading text-lg normal-case leading-snug">{t(`${id}.title`)}</h3>
            <a href={UNIVERSITY_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent/80">
              {t(`${id}.university`)}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <p className="text-sm text-muted-foreground">{t(`${id}.faculty`)}</p>
            <DocumentViewer title={t(`${id}.title`)} pdfUrl={`/documents/${id}-diploma.pdf`} imageUrl={`/documents/${id}-diploma.webp`} imageWidth={DIPLOMA_SIZE.width} imageHeight={DIPLOMA_SIZE.height} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function SkillsAndLanguages(): ReactElement {
  const t = useTranslations("about");
  const skills = [...TECH_SKILLS, ...EXTRA_SKILL_KEYS.map((key) => t(`skills.${key}`))];
  return (
    <div className="space-y-10">
      <section className="space-y-5">
        <ResumeLabel>{t("skills.label")}</ResumeLabel>
        <ul className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <li key={skill} className={CHIP_CLASS}>{skill}</li>
          ))}
        </ul>
      </section>
      <section className="space-y-5">
        <ResumeLabel>{t("languages.label")}</ResumeLabel>
        <ul className="flex flex-wrap gap-2">
          {LANGUAGE_KEYS.map((key) => (
            <li key={key} className={CHIP_CLASS}>{t(`languages.${key}`)}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function AboutRecord(): ReactElement {
  const t = useTranslations("about.career");
  return (
    <>
      <section className="space-y-6">
        <ResumeLabel>{t("label")}</ResumeLabel>
        <ol>
          {CAREER.map((item) => (
            <CareerRow key={item.id} item={item} />
          ))}
        </ol>
      </section>
      <div className="grid gap-12 md:grid-cols-2">
        <EducationList />
        <SkillsAndLanguages />
      </div>
    </>
  );
}
