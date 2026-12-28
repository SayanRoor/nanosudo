// Builds the localized team: Sayan from the site translations, the other members from ./members.
import {
  CAREER,
  CERTIFICATES,
  CURRENT_JOB_SKILLS,
  EDUCATION,
  EXTRA_SKILL_KEYS,
  FOCUS_KEYS,
  LANGUAGE_KEYS,
  MATCH_KEYS,
  PROFILE,
  ROLE_SKILLS,
  TAG_KEYS,
  TECH_SKILLS,
  WORK_SITES,
  formatPeriod,
  getCareerPointKeys,
  type SiteLink,
} from "@/features/resume/constants";
import type { Locale } from "@/i18n/config";
import { alexander } from "./members/alexander";
import { sandal } from "./members/sandal";
import { tore } from "./members/tore";
import type { MemberSource, MemberText, TeamEducation, TeamJob, TeamMember, TeamMemberId } from "./types";

export type TeamTranslator = (key: string) => string;

const UNIVERSITY_URL = "https://ku.edu.kz/";
const SOURCES: readonly MemberSource[] = [tore, alexander, sandal];

function stripProtocol(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

const SITE_LINK: SiteLink = { label: stripProtocol(PROFILE.website), url: PROFILE.website };
const MAIL_LINK: SiteLink = { label: PROFILE.email, url: `mailto:${PROFILE.email}` };

function buildSayanJobs(t: TeamTranslator): readonly TeamJob[] {
  return CAREER.map((item) => {
    const key = `about.career.${item.id}`;
    const points = getCareerPointKeys(item).map((point) => t(`${key}.${point}`));
    return {
      when: formatPeriod(item.from, item.to, t("about.career.present")),
      from: item.from,
      to: item.to ?? undefined,
      current: item.to === null,
      title: t(`${key}.title`),
      org: t(`${key}.org`),
      skills: item.to === null ? CURRENT_JOB_SKILLS : undefined,
      points,
      sites: item.showSites ? { label: t(`${key}.sites`), links: WORK_SITES } : undefined,
      // The current position carries the official job title and names the issuing organization.
      record: item.to === null ? { title: t("about.resume.pdf.position"), org: { ip: t(`${key}.orgIp`), too: t(`${key}.orgToo`) }, site: SITE_LINK, points } : undefined,
    };
  });
}

function buildSayanEducation(t: TeamTranslator): readonly TeamEducation[] {
  return EDUCATION.map(({ id, from, to }) => ({
    period: formatPeriod(from, to, ""),
    title: t(`about.education.${id}.title`),
    org: t(`about.education.${id}.university`),
    orgUrl: UNIVERSITY_URL,
    note: t(`about.education.${id}.faculty`),
    documentId: id,
    record: { year: to, degree: t(`about.education.${id}.degree`) },
  }));
}

function buildSayan(t: TeamTranslator): TeamMember {
  return {
    id: "sayan",
    fileSlug: "Sayan-Roor",
    name: t("about.hero.name"),
    role: t("about.hero.role"),
    roleSkills: ROLE_SKILLS,
    city: t("about.hero.location"),
    photo: "/about/sayan-roor.webp",
    photoAlt: t("about.hero.photoAlt"),
    tags: TAG_KEYS.map((key) => t(`about.hero.tags.${key}`)),
    lead: t("about.lead"),
    focus: FOCUS_KEYS.map((key) => t(`about.focus.${key}`)),
    match: MATCH_KEYS.map((key) => ({ skill: t(`about.match.${key}.skill`), need: t(`about.match.${key}.need`) })),
    jobs: buildSayanJobs(t),
    education: buildSayanEducation(t),
    skills: [...TECH_SKILLS, ...EXTRA_SKILL_KEYS.map((key) => t(`about.skills.${key}`))],
    languages: LANGUAGE_KEYS.map((key) => t(`about.languages.${key}`)),
    certificates: CERTIFICATES,
    socials: [
      { label: "LinkedIn", href: PROFILE.linkedin },
      { label: "GitHub", href: PROFILE.github },
      { label: "Telegram", href: PROFILE.telegram },
    ],
    record: {
      fullName: t("about.resume.pdf.fullName"),
      educationLevel: t("about.resume.pdf.valueEducation"),
      workplace: { ip: t("about.resume.pdf.workplace.ip"), too: t("about.resume.pdf.workplace.too") },
      links: [MAIL_LINK, SITE_LINK, { label: stripProtocol(PROFILE.telegram), url: PROFILE.telegram }, { label: stripProtocol(PROFILE.linkedin), url: PROFILE.linkedin }],
      skills: [...TECH_SKILLS],
    },
  };
}

function formatWhen(job: MemberSource["jobs"][number], present: string): string {
  if (job.current) return job.from ? `${job.from} — ${present}` : present;
  return [job.from, job.to].filter(Boolean).join(" — ");
}

function buildSourceJob(job: MemberSource["jobs"][number], item: MemberText["jobs"][number] | undefined, t: TeamTranslator): TeamJob {
  const { own, ...dates } = job;
  const title = item?.title ?? "";
  const points = item?.points ?? [];
  const base: TeamJob = { ...dates, when: item?.when ?? formatWhen(job, t("about.career.present")), title, org: item?.org ?? "", points };
  if (!own) return base;
  return {
    ...base,
    sites: item?.sitesLabel ? { label: item.sitesLabel, links: WORK_SITES } : undefined,
    record: { title, org: { ip: t("about.career.fullstack.orgIp"), too: t("about.career.fullstack.orgToo") }, site: SITE_LINK, points },
  };
}

function buildFromSource(source: MemberSource, locale: Locale, t: TeamTranslator): TeamMember {
  const text = source.text[locale];
  const workplaceTitle = text.workplaceTitle ?? text.role;
  return {
    id: source.id,
    fileSlug: source.fileSlug,
    name: text.name,
    role: text.role,
    roleSkills: source.roleSkills ?? [],
    city: text.city,
    photo: `/team/${source.id}.webp`,
    photoAlt: text.photoAlt,
    tags: text.tags,
    lead: text.lead,
    focus: text.focus,
    match: text.match.map(([skill, need]) => ({ skill, need })),
    jobs: source.jobs.map((job, index) => buildSourceJob(job, text.jobs[index], t)),
    education: source.education.map((entry, index) => {
      const item = text.education[index];
      const title = item?.title ?? "";
      return { period: entry.period, title, org: item?.org ?? "", record: entry.graduated ? { year: entry.graduated, degree: title } : undefined };
    }),
    skills: text.skills,
    languages: text.languages,
    certificates: source.certificates,
    socials: [],
    record: {
      fullName: text.fullName,
      educationLevel: text.educationLevel,
      workplace: { ip: `${t("team.record.workplaceIp")} — ${workplaceTitle}`, too: `${t("team.record.workplaceToo")} — ${workplaceTitle}` },
      links: [MAIL_LINK, SITE_LINK],
      skills: text.skills,
    },
  };
}

/** The team in the order it is shown: Sayan first, then the specialists. */
export function buildTeam(locale: Locale, t: TeamTranslator): readonly TeamMember[] {
  return [buildSayan(t), ...SOURCES.map((source) => buildFromSource(source, locale, t))];
}

export function buildTeamMember(locale: Locale, t: TeamTranslator, id: TeamMemberId): TeamMember {
  const member = buildTeam(locale, t).find((item) => item.id === id);
  if (!member) throw new Error(`Unknown team member: ${id}`);
  return member;
}
