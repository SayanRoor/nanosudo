// Record-of-service source of truth: profile links, career periods, education and skills.
// Shared by the About page and the PDF so both always show the same facts.
import type { Locale } from "@/i18n/config";

export const PROFILE = {
  name: "Sayan Roor",
  email: "sales@nanosudo.com",
  website: "https://nanosudo.com",
  telegram: "https://t.me/satoshi_iam",
  linkedin: "https://www.linkedin.com/in/sayan-roor/",
  github: "https://github.com/SayanRoor",
} as const;

export type CareerId = "fullstack" | "altynalmas" | "inkai" | "izbasar" | "ziksto";

export type CareerItem = {
  readonly id: CareerId;
  /** MM.YYYY */
  readonly from: string;
  /** MM.YYYY, or null while the position is current */
  readonly to: string | null;
  /** Number of `about.career.<id>.pN` bullet translations */
  readonly points: number;
  /** Show the list of work and maintained sites under this position */
  readonly showSites?: boolean;
};

/** Newest first. */
export const CAREER: readonly CareerItem[] = [
  { id: "fullstack", from: "10.2024", to: null, points: 4, showSites: true },
  { id: "altynalmas", from: "03.2024", to: "01.2025", points: 0 },
  { id: "inkai", from: "07.2022", to: "03.2024", points: 0 },
  { id: "izbasar", from: "09.2020", to: "12.2021", points: 0 },
  { id: "ziksto", from: "08.2017", to: "07.2018", points: 0 },
];

export type EducationId = "bachelor" | "master";

export const EDUCATION: readonly { readonly id: EducationId; readonly from: string; readonly to: string }[] = [
  { id: "master", from: "2018", to: "2020" },
  { id: "bachelor", from: "2013", to: "2017" },
];

export const TECH_SKILLS = ["TypeScript", "Next.js", "React Native / Expo", "Node.js", "Fastify + tRPC", "Python", "PHP", "JavaScript", "HTML", "CSS", "WordPress", "Adobe Photoshop", "PostgreSQL", "Docker", "DevOps"] as const;
/** Languages and platforms printed right under the job title. */
export const ROLE_SKILLS = ["PHP", "JavaScript", "Python", "HTML", "CSS", "WordPress"] as const;
/** Skills used in the current position, printed under it in the employment history. */
export const CURRENT_JOB_SKILLS = [...ROLE_SKILLS, "Adobe Photoshop"] as const;
/** Keys of `about.skills.*` for skills that need translation. */
export const EXTRA_SKILL_KEYS = ["e1", "e2", "e3", "e4"] as const;
export const LANGUAGE_KEYS = ["ru", "kk", "en"] as const;
export const FOCUS_KEYS = ["i1", "i2", "i3", "i4"] as const;
export const MATCH_KEYS = ["r1", "r2", "r3", "r4", "r5", "r6"] as const;
export const TAG_KEYS = ["t1", "t2", "t3", "t4", "t5"] as const;

export type SiteLink = { readonly label: string; readonly url: string };

/** Work and maintained sites, in the order they are listed: .kz sites first. */
export const WORK_SITES: readonly SiteLink[] = [
  { label: "aimaq.kz", url: "https://www.aimaq.kz/" },
  { label: "invite.kz", url: "https://invite.kz" },
  { label: "rals.kz", url: "https://rals.kz" },
  { label: "egemen.kz", url: "https://egemen.kz" },
  { label: "kazpravda.kz", url: "https://kazpravda.kz" },
  { label: "kazgazeta.kz", url: "https://kazgazeta.kz" },
  { label: "nativetravel.app", url: "https://nativetravel.app/" },
  { label: "nanosudo.com", url: PROFILE.website },
];

export type Certificate = {
  readonly id: string;
  /** Title exactly as printed on the certificate */
  readonly title: string;
  readonly issuer: string;
  /** YYYY-MM-DD */
  readonly date: string;
  /** Public verification page; when absent, `number` is shown instead */
  readonly url?: string;
  readonly number?: string;
};

/** Newest first. Source: the issued certificates (Udemy, Stepik, Alison, Coursera). */
export const CERTIFICATES: readonly Certificate[] = [
  { id: "photoshop", title: "Essential Photoshop Course: Beginner to Intermediate", issuer: "Udemy", date: "2026-12-12", url: "https://ude.my/UC-5ae4b445-41d3-4de6-a753-ea4fb623d25b" },
  { id: "html-css-js", title: "HTML CSS JS (lite)", issuer: "Stepik", date: "2026-12-11", url: "https://stepik.org/cert/3424330" },
  { id: "itil", title: "Foundations of ITIL 4 for Service Management", issuer: "Alison", date: "2026-12-10", url: "https://alison.com/verify/3a070d1e1c" },
  { id: "python", title: "Программирование на Python", issuer: "Stepik", date: "2026-12-09", url: "https://stepik.org/cert/3420962" },
  { id: "full-stack", title: "The Complete Full-Stack Web Development Bootcamp", issuer: "Udemy", date: "2025-12-04", url: "https://ude.my/UC-e4e8a045-b514-4f4c-9a5c-a4e3822c753f" },
  { id: "wordpress", title: "WordPress: Backup and Restore", issuer: "Udemy", date: "2024-10-31", url: "https://ude.my/UC-38148942-cb1d-4093-9791-72b609b3661d" },
  { id: "management", title: "Современный менеджмент", issuer: "Coursera · СПбГУ", date: "2021-08-22", url: "https://coursera.org/verify/PQWAP8CKQJFN" },
  { id: "excel-dashboards", title: "Excel: Создание эффектных и профессиональных дашбордов", issuer: "Udemy", date: "2021-06-30", url: "https://ude.my/UC-2f6acb0a-8350-472b-9838-b9129f1b43bb" },
  { id: "excel-vba", title: "Excel VBA — Программирование макросов в Excel", issuer: "Udemy", date: "2021-06-30", url: "https://ude.my/UC-8b94e534-404b-4781-ba5a-879caefee18d" },
  { id: "agile", title: "Agile и Scrum в работе над проектами и продуктами", issuer: "Coursera · ТГУ, ScrumTrek", date: "2020-12-24", url: "https://coursera.org/verify/9EZKQCGSLS7G" },
  { id: "english-speaking", title: "Speak English Professionally: In Person, Online & On the Phone", issuer: "Coursera · Georgia Tech", date: "2020-12-17", url: "https://coursera.org/verify/4DZQ8TRYNSHV" },
  { id: "english-emails", title: "Write Professional Emails in English", issuer: "Coursera · Georgia Tech", date: "2020-12-17", url: "https://coursera.org/verify/7STJSKX8S6AV" },
  { id: "innovation-projects", title: "Управление инновационными проектами", issuer: "Coursera · МФТИ", date: "2020-12-08", url: "https://coursera.org/verify/UVLJEVKLCM49" },
];

/** "2026-12-11" → "12.2026" */
export function formatCertificateDate(date: string): string {
  const [year, month] = date.split("-");
  return `${month}.${year}`;
}

/** Text shown for verification: the link without protocol, or the certificate number. */
export function getCertificateProof(certificate: Certificate, numberLabel: string): string {
  if (certificate.url) return certificate.url.replace(/^https?:\/\//, "");
  return `${numberLabel} ${certificate.number ?? "—"}`;
}

export function formatPeriod(from: string, to: string | null, presentLabel: string): string {
  return `${from} — ${to ?? presentLabel}`;
}

export function getCareerPointKeys(item: CareerItem): readonly string[] {
  return Array.from({ length: item.points }, (_, index) => `p${index + 1}`);
}

/**
 * The record of service exists in two versions, one per organization it is issued for:
 * the LLP (ТОО «Turismo») and the sole proprietorship (ИП Tengri Tech Dev).
 */
export const RESUME_ORGS = ["too", "ip"] as const;
export type ResumeOrg = (typeof RESUME_ORGS)[number];
export const DEFAULT_RESUME_ORG: ResumeOrg = "ip";

/** Record of service of a team member; `memberId` is one of TEAM_MEMBER_IDS. */
export function getResumeHref(locale: Locale, org: ResumeOrg, memberId: string): string {
  return `/api/team/${memberId}/${locale}/${org}`;
}

/** `fileSlug` is the member's Latin name, e.g. "Sayan-Roor". */
export function getResumeFileName(locale: Locale, org: ResumeOrg, fileSlug: string): string {
  return `${fileSlug}-Service-Record-${org.toUpperCase()}-${locale.toUpperCase()}.pdf`;
}
