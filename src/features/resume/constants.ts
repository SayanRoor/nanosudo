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

export type CareerId = "nta" | "nanosudo" | "altynalmas" | "inkai" | "izbasar" | "ziksto";

export type CareerItem = {
  readonly id: CareerId;
  /** MM.YYYY */
  readonly from: string;
  /** MM.YYYY, or null while the position is current */
  readonly to: string | null;
  /** Number of `about.career.<id>.pN` bullet translations */
  readonly points: number;
};

/** Newest first. */
export const CAREER: readonly CareerItem[] = [
  { id: "nta", from: "10.2025", to: null, points: 2 },
  { id: "nanosudo", from: "10.2024", to: null, points: 2 },
  { id: "altynalmas", from: "03.2024", to: "01.2025", points: 0 },
  { id: "inkai", from: "07.2022", to: "03.2024", points: 2 },
  { id: "izbasar", from: "09.2020", to: "12.2021", points: 0 },
  { id: "ziksto", from: "08.2017", to: "07.2018", points: 0 },
];

export type EducationId = "bachelor" | "master";

export const EDUCATION: readonly { readonly id: EducationId; readonly from: string; readonly to: string }[] = [
  { id: "master", from: "2018", to: "2020" },
  { id: "bachelor", from: "2013", to: "2017" },
];

export const TECH_SKILLS = ["TypeScript", "Next.js", "React Native / Expo", "Node.js", "Fastify + tRPC", "PostgreSQL", "Docker", "DevOps"] as const;
/** Keys of `about.skills.*` for skills that need translation. */
export const EXTRA_SKILL_KEYS = ["e1", "e2", "e3", "e4"] as const;
export const LANGUAGE_KEYS = ["ru", "kk", "en"] as const;
export const FOCUS_KEYS = ["i1", "i2", "i3", "i4"] as const;
export const MATCH_KEYS = ["r1", "r2", "r3", "r4", "r5", "r6"] as const;
export const TAG_KEYS = ["t1", "t2", "t3", "t4", "t5"] as const;

export function formatPeriod(from: string, to: string | null, presentLabel: string): string {
  return `${from} — ${to ?? presentLabel}`;
}

export function getCareerPointKeys(item: CareerItem): readonly string[] {
  return Array.from({ length: item.points }, (_, index) => `p${index + 1}`);
}

export function getResumeHref(locale: Locale): string {
  return `/api/resume/${locale}`;
}

export function getResumeFileName(locale: Locale): string {
  return `Sayan-Roor-Service-Record-${locale.toUpperCase()}.pdf`;
}
