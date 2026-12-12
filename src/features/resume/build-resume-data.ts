// Builds the localized resume content from the site translations.
import type { Locale } from "@/i18n/config";
import {
  EDUCATION_PERIODS,
  EXPERIENCE_PERIODS,
  PROFILE,
  RESUME_PROJECT_IDS,
  SKILL_GROUPS,
  formatPeriod,
} from "./constants";

export type ResumeEntry = {
  readonly period: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly description: string;
};

export type ResumeLink = { readonly label: string; readonly url: string };

export type ResumeData = {
  readonly locale: Locale;
  readonly name: string;
  readonly role: string;
  readonly location: string;
  readonly links: readonly ResumeLink[];
  readonly summary: string;
  readonly background: string;
  readonly experience: readonly ResumeEntry[];
  readonly education: readonly ResumeEntry[];
  readonly skills: readonly { readonly title: string; readonly items: readonly string[] }[];
  readonly projects: readonly { readonly title: string; readonly description: string }[];
  readonly titles: Readonly<Record<"summary" | "experience" | "education" | "skills" | "projects" | "contacts" | "background", string>>;
  readonly footer: string;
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
    { label: stripProtocol(PROFILE.github), url: PROFILE.github },
  ];
}

function buildTitles(t: ResumeTranslator): ResumeData["titles"] {
  return {
    summary: t("about.resume.pdf.summaryTitle"),
    experience: t("about.resume.pdf.experienceTitle"),
    education: t("about.resume.pdf.educationTitle"),
    skills: t("about.resume.pdf.skillsTitle"),
    projects: t("about.resume.pdf.projectsTitle"),
    contacts: t("about.resume.pdf.contactsTitle"),
    background: t("about.resume.pdf.backgroundTitle"),
  };
}

export function buildResumeData(locale: Locale, t: ResumeTranslator): ResumeData {
  const present = t("about.experience.present");
  return {
    locale,
    name: PROFILE.name,
    role: t("home.hero.subtitle"),
    location: t("about.resume.pdf.location"),
    links: buildLinks(),
    summary: t("about.resume.pdf.summary"),
    background: t("about.resume.pdf.background"),
    experience: EXPERIENCE_PERIODS.map(({ id, from, to }) => ({
      period: formatPeriod(from, to, present),
      title: t(`about.experience.${id}.title`),
      description: t(`about.experience.${id}.description`),
    })),
    education: EDUCATION_PERIODS.map(({ id, from, to }) => ({
      period: formatPeriod(from, to, present),
      title: t(`about.education.${id}.title`),
      subtitle: t(`about.education.${id}.university`),
      description: t(`about.education.${id}.faculty`),
    })),
    skills: SKILL_GROUPS.map(({ id, skills }) => ({ title: t(`about.stack.groups.${id}`), items: skills })),
    projects: RESUME_PROJECT_IDS.map((id) => ({
      title: t(`cases.projects.${id}.title`),
      description: t(`cases.projects.${id}.shortDescription`),
    })),
    titles: buildTitles(t),
    footer: t("about.resume.pdf.footer"),
  };
}
