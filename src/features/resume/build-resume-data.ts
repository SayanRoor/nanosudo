// Builds the localized record-of-service content from the site translations.
// The document follows the current Kazakhstan record-of-service form (Annex 2 to Order No. 158).
import type { Locale } from "@/i18n/config";
import {
  CAREER,
  CERTIFICATES,
  EDUCATION,
  LANGUAGE_KEYS,
  PROFILE,
  type ResumeOrg,
  TECH_SKILLS,
  WORK_SITES,
  formatCertificateDate,
  getCertificateProof,
  getCareerPointKeys,
} from "./constants";

export type ResumeLink = { readonly label: string; readonly url: string };

export type ResumeEntry = {
  /** Date hired, MM.YYYY */
  readonly from: string;
  /** Date left, MM.YYYY, or the "present" label */
  readonly to: string;
  readonly title: string;
  readonly organization: string;
  /** Site of the employer, printed as a link in front of the organization */
  readonly site?: ResumeLink;
  readonly points: readonly string[];
  /** Labelled list of links shown under the entry (work and maintained sites) */
  readonly sites?: { readonly label: string; readonly links: readonly ResumeLink[] };
};

export type ResumeCertificate = {
  readonly title: string;
  /** Issuer and date, e.g. "Udemy · 12.2025" */
  readonly meta: string;
  /** Verification link text, or the certificate number when there is no link */
  readonly proof: string;
  readonly url?: string;
};

/** A field of the form: bilingual label and its value. */
export type ResumeField = { readonly label: string; readonly value: string };

const LABEL_KEYS = [
  "docTitle", "photo", "sectionService", "colDate", "colHired", "colLeft", "colPosition",
  "hrHead", "hrName", "signature", "date", "stamp", "sectionCourses", "sectionSkills", "note", "footer",
] as const;

type ResumeLabelKey = (typeof LABEL_KEYS)[number];

export type ResumeData = {
  readonly locale: Locale;
  /** Organization this version is issued for */
  readonly org: ResumeOrg;
  readonly fullName: string;
  readonly role: string;
  readonly links: readonly ResumeLink[];
  /** Personal data, in the order of the official form. */
  readonly personal: readonly ResumeField[];
  /** Employment history, chronological order, oldest first. */
  readonly service: readonly ResumeEntry[];
  readonly skills: readonly string[];
  readonly certificates: readonly ResumeCertificate[];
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

/**
 * Fields in the order of the official form (Annex 2 to Order No. 158 of 10.09.2021).
 * Only the fields that can be filled in are listed: personal identifiers are never published
 * (the PDF is public) and the civil-service-only fields do not apply.
 */
function buildPersonal(t: ResumeTranslator, org: ResumeOrg): readonly ResumeField[] {
  const pdf = (key: string): string => t(`about.resume.pdf.${key}`);
  const graduated = [...EDUCATION].reverse();
  return [
    { label: pdf("fieldFullName"), value: pdf("fullName") },
    { label: pdf("fieldWorkplace"), value: pdf(`workplace.${org}`) },
    { label: pdf("fieldEducation"), value: pdf("valueEducation") },
    { label: pdf("fieldGraduation"), value: graduated.map(({ id, to }) => `${to} — ${t(`about.education.${id}.university`)}`).join("; ") },
    { label: pdf("fieldSpecialty"), value: graduated.map(({ id }) => t(`about.education.${id}.degree`)).join("; ") },
    { label: pdf("fieldLanguages"), value: LANGUAGE_KEYS.map((key) => t(`about.languages.${key}`)).join(", ") },
  ];
}

function buildService(t: ResumeTranslator, org: ResumeOrg): readonly ResumeEntry[] {
  const orgKey = org === "too" ? "orgToo" : "orgIp";
  const present = t("about.resume.pdf.present");
  const site: ResumeLink = { label: stripProtocol(PROFILE.website), url: PROFILE.website };
  return [...CAREER].reverse().map((item) => ({
    from: item.from,
    to: item.to ?? present,
    // The current position carries the official job title of the document.
    title: item.to === null ? t("about.resume.pdf.position") : t(`about.career.${item.id}.title`),
    // The current position names the organization this version is issued for.
    organization: t(`about.career.${item.id}.${item.to === null ? orgKey : "org"}`),
    site: item.to === null ? site : undefined,
    points: getCareerPointKeys(item).map((key) => t(`about.career.${item.id}.${key}`)),
    sites: item.showSites ? { label: t(`about.career.${item.id}.sites`), links: WORK_SITES } : undefined,
  }));
}

function buildCertificates(t: ResumeTranslator): readonly ResumeCertificate[] {
  const numberLabel = t("about.certificates.number");
  return CERTIFICATES.map((certificate) => ({
    title: certificate.title,
    meta: `${certificate.issuer} · ${formatCertificateDate(certificate.date)}`,
    proof: getCertificateProof(certificate, numberLabel),
    url: certificate.url,
  }));
}

export function buildResumeData(locale: Locale, t: ResumeTranslator, org: ResumeOrg): ResumeData {
  const labels = Object.fromEntries(LABEL_KEYS.map((key) => [key, t(`about.resume.pdf.${key}`)])) as Record<ResumeLabelKey, string>;
  return {
    locale,
    org,
    fullName: t("about.resume.pdf.fullName"),
    role: t("about.hero.role"),
    links: buildLinks(),
    personal: buildPersonal(t, org),
    service: buildService(t, org),
    skills: [...TECH_SKILLS],
    certificates: buildCertificates(t),
    labels,
  };
}
