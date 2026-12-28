// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createTranslator } from "next-intl";

import { CAREER, CERTIFICATES, RESUME_ORGS, TECH_SKILLS, buildResumeData, type ResumeData, type ResumeOrg } from "@/features/resume";
import { TEAM_MEMBER_IDS, buildTeam, buildTeamMember, type TeamMemberId } from "@/features/team";
import { locales, type Locale } from "@/i18n/config";
import { generateResumePdf } from "./resume";

async function loadTranslator(locale: Locale): Promise<(key: string) => string> {
  const messages = (await import(`../../../messages/${locale}.json`)).default as Record<string, unknown>;
  const t = createTranslator({ locale, messages });
  return (key) => t(key as never);
}

async function loadResume(locale: Locale, org: ResumeOrg = "ip", memberId: TeamMemberId = "sayan"): Promise<ResumeData> {
  const t = await loadTranslator(locale);
  return buildResumeData(locale, t, org, buildTeamMember(locale, t, memberId));
}

function countPages(pdf: Buffer): number {
  return (pdf.toString("latin1").match(/\/Type \/Page\b/g) ?? []).length;
}

const PERSONAL_IDENTIFIERS = /ИИН|ЖСН|IIN|рождения|birth|\b\d{12}\b/i;

describe.each(locales)("record of service (%s)", (locale) => {
  it("has every translated field filled in", async () => {
    const data = await loadResume(locale);
    const texts = [
      data.fullName,
      data.role,
      ...Object.values(data.labels),
      ...data.skills,
      ...data.personal.flatMap((field) => [field.label, field.value]),
      ...data.certificates.flatMap((item) => [item.title, item.meta, item.proof]),
      ...data.service.flatMap((item) => [item.from, item.to, item.title, item.organization, ...item.points]),
    ];
    texts.forEach((text) => {
      expect(text.trim()).not.toBe("");
      expect(text).not.toMatch(/^(about|home|cases|team)\./);
    });
  });

  it("lists every position in chronological order, oldest first", async () => {
    const data = await loadResume(locale);
    expect(data.service).toHaveLength(CAREER.length);
    expect(data.service[0]?.from).toBe("08.2017");
    expect(data.service.at(-1)?.from).toBe("10.2024");
    expect(data.service.at(-1)?.sites?.links.length).toBeGreaterThan(0);
  });

  it("lists only filled-in fields and no personal identifiers", async () => {
    const data = await loadResume(locale);
    expect(data.personal).toHaveLength(6);
    data.personal.forEach((field) => {
      expect(field.value.trim()).not.toMatch(/^[-—]?$/);
      expect(field.label).not.toMatch(PERSONAL_IDENTIFIERS);
    });
  });

  it("gives every certificate a verification link or a number", async () => {
    const data = await loadResume(locale);
    expect(data.certificates).toHaveLength(CERTIFICATES.length);
    data.certificates.forEach((certificate) => {
      expect(certificate.url ?? certificate.proof).toMatch(/\S/);
      if (certificate.url) expect(certificate.url).toMatch(/^https:\/\/(ude\.my|stepik\.org|alison\.com|coursera\.org)\//);
    });
  });

  it("names a different organization in each version", async () => {
    const [too, ip] = await Promise.all(RESUME_ORGS.map((org) => loadResume(locale, org)));
    expect(too?.personal[1]?.value).toMatch(/Turismo/);
    expect(too?.personal[1]?.value).not.toMatch(/Tengri/);
    expect(ip?.personal[1]?.value).toMatch(/nanosudo\.com/);
    expect(ip?.personal[1]?.value).not.toMatch(/Tengri/);
    expect(ip?.personal[1]?.value).not.toMatch(/Turismo/);
    expect(too?.service.at(-1)?.organization).not.toBe(ip?.service.at(-1)?.organization);
    // Earlier positions are identical in both versions.
    expect(too?.service.slice(0, -1)).toEqual(ip?.service.slice(0, -1));
  });

  it("gives the current position the document job title and a link to the site", async () => {
    const data = await loadResume(locale);
    const current = data.service.at(-1);
    expect(current?.title).toMatch(/\(Full-stack .+\)$/);
    expect(current?.site?.url).toBe("https://nanosudo.com");
    expect(current?.organization).not.toMatch(/Tengri|NanoSudo/);
    expect(data.personal[1]?.value).toContain(current?.title);
  });

  it("shows the key skills under the role of Sayan and Tore, and under Sayan's current position", async () => {
    const [sayan, tore] = await Promise.all([loadResume(locale), loadResume(locale, "ip", "tore")]);
    [sayan, tore].forEach((data) => {
      expect(data.roleSkills).toEqual(["PHP", "JavaScript", "Python", "HTML", "CSS", "WordPress"]);
      data.roleSkills.forEach((skill) => expect(data.skills).toContain(skill));
    });
    expect(sayan.service.at(-1)?.skills).toEqual([...sayan.roleSkills, "Adobe Photoshop"]);
    tore.service.forEach((entry) => expect(entry.skills?.length).toBeGreaterThan(0));
  });

  it("lists Adobe Photoshop in the nanosudo.com position and in the skills of Sayan and Tore", async () => {
    const records = await Promise.all([loadResume(locale), loadResume(locale, "ip", "tore")]);
    records.forEach((data) => {
      expect(data.service.find((entry) => entry.site)?.skills).toContain("Adobe Photoshop");
      expect(data.skills).toContain("Adobe Photoshop");
    });
  });

  it("lists Tore's freelance position at nanosudo.com next to the other employers", async () => {
    const [ip, too] = await Promise.all(RESUME_ORGS.map((org) => loadResume(locale, org, "tore"))).then(([a, b]) => [b, a]);
    const own = ip?.service.find((entry) => entry.site);
    expect(own?.from).toBe("10.2024");
    expect(own?.title).toMatch(/фриланс|freelance/);
    expect(own?.sites?.links.length).toBeGreaterThan(0);
    expect(ip?.personal[1]?.value).toContain(own?.title);
    expect(too?.service.find((entry) => entry.site)?.organization).toMatch(/Turismo/);
  });

  it("lists only technical skills", async () => {
    const data = await loadResume(locale);
    expect(data.skills).toEqual([...TECH_SKILLS]);
  });
});

describe.each(locales)("team (%s)", (locale) => {
  it("lists Sayan first, then the specialists, with complete profiles", async () => {
    const team = buildTeam(locale, await loadTranslator(locale));
    expect(team.map((member) => member.id)).toEqual([...TEAM_MEMBER_IDS]);
    team.forEach((member) => {
      const texts = [member.name, member.role, member.city, member.lead, member.photoAlt, ...member.tags, ...member.focus, ...member.skills];
      texts.forEach((text) => expect(text.trim()).not.toBe(""));
      expect(member.jobs.length).toBeGreaterThan(0);
      member.jobs.forEach((job) => expect([job.when, job.title, job.org].every((text) => text.trim() !== "")).toBe(true));
      member.education.forEach((item) => expect([item.period, item.title, item.org].every((text) => text.trim() !== "")).toBe(true));
    });
  });

  describe.each(TEAM_MEMBER_IDS)("record of service of %s", (memberId) => {
    it("names the organization of each version and publishes no personal identifiers", async () => {
      const [too, ip] = await Promise.all(RESUME_ORGS.map((org) => loadResume(locale, org, memberId)));
      expect(too?.personal[1]?.value).toMatch(/Turismo/);
      expect(ip?.personal[1]?.value).toMatch(/nanosudo\.com/);
      const texts = [...(ip?.personal ?? []).flatMap((field) => [field.label, field.value]), ...(ip?.service ?? []).flatMap((item) => [item.title, item.organization])];
      texts.forEach((text) => {
        expect(text.trim()).not.toBe("");
        expect(text).not.toMatch(PERSONAL_IDENTIFIERS);
      });
    });

    it("lists the positions oldest first, the current one last", async () => {
      const data = await loadResume(locale, "ip", memberId);
      const years = data.service.map((item) => Number(item.from.split(".")[1] ?? Number.POSITIVE_INFINITY));
      expect(years).toEqual([...years].sort((a, b) => a - b));
      expect(data.service.at(-1)?.to.trim()).not.toBe("");
    });

    it.each(RESUME_ORGS)("renders a valid two-page PDF (%s)", async (org) => {
      const pdf = await generateResumePdf(await loadResume(locale, org, memberId));
      expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
      expect(countPages(pdf)).toBe(2);
    });
  });
});
