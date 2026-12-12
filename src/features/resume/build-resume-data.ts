// Builds the localized record-of-service content from the site translations.
import type { Locale } from "@/i18n/config";
import {
  CAREER,
  EDUCATION,
  EXTRA_SKILL_KEYS,
  LANGUAGE_KEYS,
  PROFILE,
  TECH_SKILLS,
  formatPeriod,
  getCareerPointKeys,
} from "./constants";

export type ResumeEntry = {
  readonly period: string;
  readonly title: string;
  readonly organization: string;
  readonly points: readonly string[];
};

export type ResumeLink = { readonly label: string; readonly url: string };

type ResumeLabelKey =
  | "docTitle" | "docSubtitle" | "serviceTitle" | "colNo" | "colPeriod" | "colPosition"
  | "educationTitle" | "skillsTitle" | "languagesTitle" | "note" | "signature" | "date" | "stamp" | "footer";

const LABEL_KEYS: readonly ResumeLabelKey[] = [
  "docTitle", "docSubtitle", "serviceTitle", "colNo", "colPeriod", "colPosition",
  "educationTitle", "skillsTitle", "languagesTitle", "note", "signature", "date", "stamp", "footer",
];

export type ResumeData = {
  readonly locale: Locale;
  readonly fullName: string;
  readonly role: string;
  readonly location: string;
  readonly links: readonly ResumeLink[];
  /** Chronological order, oldest first, as a record of service is kept. */
  readonly service: readonly ResumeEntry[];
  readonly education: readonly ResumeEntry[];
  readonly skills: readonly string[];
  readonly languages: readonly string[];
  readonly labels: Readonly<Record<ResumeLabelKey, string>>;
};

export type ResumeTranslator = (key: string) => string;

function stripProtocol(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function buildLinks(): readonly ResumeLink[] {
  return [
    { label: PROFILE.email, url: `mailto:${PROFILE.email}` },
    { label: stripProtocol(PROFILE.website), url: PROFILE.website },
    { label: stripProtocol(PROFILE.telegram), url: PROFILE.telegram },
    { label: stripProtocol(PROFILE.linkedin), url: PROFILE.linkedin },
  ];
}

function buildService(t: ResumeTranslator): readonly ResumeEntry[] {
  const present = t("about.career.present");
  return [...CAREER].reverse().map((item) => ({
    period: formatPeriod(item.from, item.to, present),
    title: t(`about.career.${item.id}.title`),
    organization: t(`about.career.${item.id}.org`),
    points: getCareerPointKeys(item).map((key) => t(`about.career.${item.id}.${key}`)),
  }));
}

function buildEducation(t: ResumeTranslator): readonly ResumeEntry[] {
  return [...EDUCATION].reverse().map(({ id, from, to }) => ({
    period: formatPeriod(from, to, ""),
    title: t(`about.education.${id}.title`),
    organization: t(`about.education.${id}.university`),
    points: [t(`about.education.${id}.faculty`)],
  }));
}

export function buildResumeData(locale: Locale, t: ResumeTranslator): ResumeData {
  const labels = Object.fromEntries(LABEL_KEYS.map((key) => [key, t(`about.resume.pdf.${key}`)])) as Record<ResumeLabelKey, string>;
  return {
    locale,
    fullName: t("about.resume.pdf.fullName"),
    role: t("about.hero.role"),
    location: t("about.hero.location"),
    links: buildLinks(),
    service: buildService(t),
    education: buildEducation(t),
    skills: [...TECH_SKILLS, ...EXTRA_SKILL_KEYS.map((key) => t(`about.skills.${key}`))],
    languages: LANGUAGE_KEYS.map((key) => t(`about.languages.${key}`)),
    labels,
  };
}
