// Builds the localized record-of-service content from the site translations.
// The document follows the current Kazakhstan record-of-service form (Annex 2 to Order No. 158).
import type { TeamMember, TeamMemberId } from "@/features/team/types";
import type { Locale } from "@/i18n/config";
import { type ResumeOrg, formatCertificateDate, getCertificateProof } from "./constants";

export type ResumeLink = { readonly label: string; readonly url: string };

export type ResumeEntry = {
  /** Date hired, MM.YYYY; empty when the source does not state it */
  readonly from: string;
  /** Date left, MM.YYYY, or the "present" label */
  readonly to: string;
  readonly title: string;
  readonly organization: string;
  /** Site of the employer, printed as a link in front of the organization */
  readonly site?: ResumeLink;
  /** Skills printed under the job title */
  readonly skills?: readonly string[];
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
  "docTitle", "photo", "sectionService", "careerSkills", "colDate", "colHired", "colLeft", "colPosition",
  "hrHead", "hrName", "signature", "date", "stamp", "sectionCourses", "sectionSkills", "note", "footer",
] as const;

type ResumeLabelKey = (typeof LABEL_KEYS)[number];

export type ResumeData = {
  readonly locale: Locale;
  /** Organization this version is issued for */
  readonly org: ResumeOrg;
  /** Whose record this is; selects the photo and the page anchor */
  readonly memberId: TeamMemberId;
  readonly fullName: string;
  readonly role: string;
  /** Key skills printed under the role */
  readonly roleSkills: readonly string[];
  /** Printed above the employment table; not tied to one employer */
  readonly careerSkills: readonly string[];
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

/**
 * Fields in the order of the official form (Annex 2 to Order No. 158 of 10.09.2021).
 * Only the fields that can be filled in are listed: personal identifiers are never published
 * (the PDF is public) and the civil-service-only fields do not apply.
 */
function buildPersonal(t: ResumeTranslator, member: TeamMember, org: ResumeOrg): readonly ResumeField[] {
  const pdf = (key: string): string => t(`about.resume.pdf.${key}`);
  const graduated = member.education.filter((item) => item.record).reverse();
  const fields: readonly ResumeField[] = [
    { label: pdf("fieldFullName"), value: member.record.fullName },
    { label: pdf("fieldWorkplace"), value: member.record.workplace[org] },
    { label: pdf("fieldEducation"), value: member.record.educationLevel },
    { label: pdf("fieldGraduation"), value: graduated.map((item) => `${item.record?.year} — ${item.org}`).join("; ") },
    { label: pdf("fieldSpecialty"), value: graduated.map((item) => item.record?.degree).join("; ") },
    { label: pdf("fieldLanguages"), value: member.languages.join(", ") },
  ];
  return fields.filter((field) => field.value.trim() !== "");
}

/** Oldest first. Positions are listed as title and organization; only `record` adds detail. */
function buildService(t: ResumeTranslator, member: TeamMember, org: ResumeOrg): readonly ResumeEntry[] {
  const present = t("about.resume.pdf.present");
  return [...member.jobs].reverse().map((job) => ({
    from: job.from ?? "",
    to: job.current ? present : (job.to ?? ""),
    title: job.record?.title ?? job.title,
    organization: job.record?.org[org] ?? job.org,
    site: job.record?.site,
    skills: job.skills,
    points: job.record?.points ?? [],
    sites: job.sites,
  }));
}

function buildCertificates(t: ResumeTranslator, member: TeamMember): readonly ResumeCertificate[] {
  const numberLabel = t("about.certificates.number");
  return member.certificates.map((certificate) => ({
    title: certificate.title,
    meta: `${certificate.issuer} · ${formatCertificateDate(certificate.date)}`,
    proof: getCertificateProof(certificate, numberLabel),
    url: certificate.url,
  }));
}

export function buildResumeData(locale: Locale, t: ResumeTranslator, org: ResumeOrg, member: TeamMember): ResumeData {
  const labels = Object.fromEntries(LABEL_KEYS.map((key) => [key, t(`about.resume.pdf.${key}`)])) as Record<ResumeLabelKey, string>;
  return {
    locale,
    org,
    memberId: member.id,
    fullName: member.record.fullName,
    role: member.role,
    roleSkills: member.roleSkills,
    careerSkills: member.careerSkills,
    links: member.record.links,
    personal: buildPersonal(t, member, org),
    service: buildService(t, member, org),
    skills: member.record.skills,
    certificates: buildCertificates(t, member),
    labels,
  };
}
