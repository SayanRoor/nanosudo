// Team data model: one shape for every member, used by the Team page and the record-of-service PDF.
import type { Certificate, ResumeOrg, SiteLink } from "@/features/resume/constants";
import type { Locale } from "@/i18n/config";

export const TEAM_MEMBER_IDS = ["sayan", "tore", "alexander", "sandal"] as const;
export type TeamMemberId = (typeof TEAM_MEMBER_IDS)[number];

export type TeamJob = {
  /** Period as shown on the page, e.g. "05.2026 — present" */
  readonly when: string;
  /** MM.YYYY; absent when the source does not state it */
  readonly from?: string;
  readonly to?: string;
  readonly current?: boolean;
  readonly title: string;
  readonly org: string;
  /** Skills shown under the job title; only those used in this very position */
  readonly skills?: readonly string[];
  readonly points: readonly string[];
  /** Work and maintained sites listed under the position */
  readonly sites?: { readonly label: string; readonly links: readonly SiteLink[] };
  /** How the position is written in the record of service, when it differs from the page */
  readonly record?: {
    readonly title: string;
    readonly org: Readonly<Record<ResumeOrg, string>>;
    readonly site?: SiteLink;
    readonly points: readonly string[];
  };
};

export type TeamEducation = {
  readonly period: string;
  readonly title: string;
  readonly org: string;
  readonly orgUrl?: string;
  readonly note?: string;
  /** Scanned diploma in /public/documents/<documentId>-diploma.{pdf,webp} */
  readonly documentId?: string;
  /** Graduation entry of the record of service; absent for short courses */
  readonly record?: { readonly year: string; readonly degree: string };
};

export type TeamSocial = { readonly label: "LinkedIn" | "GitHub" | "Telegram"; readonly href: string };

export type TeamMember = {
  readonly id: TeamMemberId;
  /** Latin name used in the PDF file name, e.g. "Tore-Ziken" */
  readonly fileSlug: string;
  readonly name: string;
  readonly role: string;
  /** Key languages and platforms shown right under the role; may be empty */
  readonly roleSkills: readonly string[];
  readonly city: string;
  readonly photo: string;
  readonly photoAlt: string;
  readonly tags: readonly string[];
  readonly lead: string;
  readonly focus: readonly string[];
  readonly match: readonly { readonly skill: string; readonly need: string }[];
  /** Newest first */
  readonly jobs: readonly TeamJob[];
  readonly education: readonly TeamEducation[];
  readonly skills: readonly string[];
  readonly languages: readonly string[];
  /** Newest first */
  readonly certificates: readonly Certificate[];
  readonly socials: readonly TeamSocial[];
  /** Fields that exist only in the record of service */
  readonly record: {
    readonly fullName: string;
    readonly educationLevel: string;
    readonly workplace: Readonly<Record<ResumeOrg, string>>;
    readonly links: readonly SiteLink[];
    readonly skills: readonly string[];
  };
};

/** Translated part of a member that is kept in code rather than in the message files. */
export type MemberText = {
  readonly name: string;
  /** Surname first, as the record of service requires */
  readonly fullName: string;
  readonly role: string;
  readonly city: string;
  readonly photoAlt: string;
  readonly tags: readonly string[];
  readonly lead: string;
  readonly focus: readonly string[];
  readonly match: readonly (readonly [skill: string, need: string])[];
  /** Same order as `MemberSource.jobs`; `when` overrides the computed period */
  readonly jobs: readonly { readonly title: string; readonly org: string; readonly when?: string; readonly points?: readonly string[]; readonly sitesLabel?: string }[];
  /** Same order as `MemberSource.education` */
  readonly education: readonly { readonly title: string; readonly org: string }[];
  readonly skills: readonly string[];
  readonly languages: readonly string[];
  readonly educationLevel: string;
  /** Job title in our team for the record of service, when it differs from `role` */
  readonly workplaceTitle?: string;
};

export type MemberSource = {
  readonly id: Exclude<TeamMemberId, "sayan">;
  readonly fileSlug: string;
  readonly roleSkills?: readonly string[];
  /** Newest first */
  readonly jobs: readonly { readonly from?: string; readonly to?: string; readonly current?: boolean; readonly skills?: readonly string[]; /** Position in our own team: linked to the site, named per organization, lists the work sites */ readonly own?: boolean }[];
  /** `graduated` lists the entry in the record of service under that year */
  readonly education: readonly { readonly period: string; readonly graduated?: string }[];
  /** Newest first. Source: the issued certificates. */
  readonly certificates: readonly Certificate[];
  readonly text: Readonly<Record<Locale, MemberText>>;
};
