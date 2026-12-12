// Resume source of truth: profile links, periods, skill groups and featured projects.
// Shared by the About page and the PDF resume so both always show the same facts.
import type { Locale } from "@/i18n/config";

export const PROFILE = {
  name: "Sayan Roor",
  email: "sales@nanosudo.com",
  website: "https://nanosudo.com",
  telegram: "https://t.me/satoshi_iam",
  linkedin: "https://www.linkedin.com/in/sayan-roor/",
  github: "https://github.com/SayanRoor",
} as const;

export type SkillGroupId = "frontend" | "backend" | "ai" | "integrations" | "devops";

export type SkillGroup = {
  readonly id: SkillGroupId;
  readonly skills: readonly string[];
};

export const SKILL_GROUPS: readonly SkillGroup[] = [
  { id: "frontend", skills: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion"] },
  { id: "backend", skills: ["Node.js", "NestJS", "tRPC", "Prisma", "PostgreSQL", "Supabase", "Redis"] },
  { id: "ai", skills: ["Claude API", "ChatGPT", "n8n", "Make.com"] },
  { id: "integrations", skills: ["CRM", "1C", "Kaspi API", "WhatsApp", "Payload CMS"] },
  { id: "devops", skills: ["Docker", "Nginx", "Vercel", "Cloudflare"] },
];

export type ExperienceId = "frontend" | "fullstack" | "independent";

/** `to: null` means the role is current. */
export const EXPERIENCE_PERIODS: readonly { readonly id: ExperienceId; readonly from: number; readonly to: number | null }[] = [
  { id: "independent", from: 2024, to: null },
  { id: "fullstack", from: 2021, to: 2023 },
  { id: "frontend", from: 2019, to: 2021 },
];

export type EducationId = "bachelor" | "master";

export const EDUCATION_PERIODS: readonly { readonly id: EducationId; readonly from: number; readonly to: number }[] = [
  { id: "master", from: 2018, to: 2020 },
  { id: "bachelor", from: 2013, to: 2017 },
];

/** Case ids from `cases.projects.*` shown in the resume, newest first. */
export const RESUME_PROJECT_IDS = ["invite", "rals", "egemen", "kazgazeta", "nativetravel-app"] as const;

export function formatPeriod(from: number, to: number | null, presentLabel: string): string {
  return `${from} – ${to ?? presentLabel}`;
}

export function getResumeHref(locale: Locale): string {
  return `/api/resume/${locale}`;
}

export function getResumeFileName(locale: Locale): string {
  return `Sayan-Roor-Resume-${locale.toUpperCase()}.pdf`;
}
