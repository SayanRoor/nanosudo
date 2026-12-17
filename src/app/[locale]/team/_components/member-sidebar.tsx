"use client";

// Résumé sidebar of a team member: portrait, name, role, focus tags and the record-of-service download.
import { useState, type ReactElement } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowDown, ArrowRight, Github, Linkedin, Send } from "lucide-react";

import { DEFAULT_RESUME_ORG, RESUME_ORGS, getResumeFileName, getResumeHref, type ResumeOrg } from "@/features/resume";
import type { TeamMember, TeamSocial } from "@/features/team";
import { locales, type Locale } from "@/i18n/config";
import { Link } from "@/i18n/routing";
import { cn } from "@/lib/cn";

const SOCIAL_ICON = { LinkedIn: Linkedin, GitHub: Github, Telegram: Send } as const;

const PILL_CLASS =
  "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.97]";

const PILL_ACTIVE = "border-accent bg-accent text-accent-foreground shadow-soft hover:bg-accent/90 hover:text-accent-foreground";
const PILL_IDLE = "border-border/70 text-foreground hover:border-accent hover:text-accent";

type OrgSwitchProps = {
  readonly value: ResumeOrg;
  readonly onChange: (org: ResumeOrg) => void;
};

/** Chooses which version of the record of service the language buttons download. */
function OrgSwitch({ value, onChange }: OrgSwitchProps): ReactElement {
  const t = useTranslations("about.hero");
  return (
    <div role="group" aria-label={t("orgLabel")} className="flex flex-wrap gap-2">
      {RESUME_ORGS.map((org) => (
        <button
          key={org}
          type="button"
          aria-pressed={org === value}
          onClick={() => onChange(org)}
          className={cn(PILL_CLASS, org === value ? "border-accent bg-accent/10 text-accent" : PILL_IDLE)}
        >
          {t(`orgs.${org}`)}
        </button>
      ))}
    </div>
  );
}

function DownloadRow({ current, label, member }: { readonly current: Locale; readonly label: string; readonly member: TeamMember }): ReactElement {
  const t = useTranslations("about.hero");
  const [org, setOrg] = useState<ResumeOrg>(DEFAULT_RESUME_ORG);
  const ordered = [current, ...locales.filter((locale) => locale !== current)];
  return (
    <div className="space-y-3">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-2">
        {ordered.map((locale) => (
          <a
            key={locale}
            href={getResumeHref(locale, org, member.id)}
            download={getResumeFileName(locale, org, member.fileSlug)}
            hrefLang={locale}
            type="application/pdf"
            aria-label={`${member.name}: ${label} — ${t(`orgs.${org}`)}, ${locale.toUpperCase()}`}
            className={cn(PILL_CLASS, locale === current ? PILL_ACTIVE : PILL_IDLE)}
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            {locale.toUpperCase()}
          </a>
        ))}
      </div>
      <OrgSwitch value={org} onChange={setOrg} />
    </div>
  );
}

function SidebarLinks({ discuss, socials }: { readonly discuss: string; readonly socials: readonly TeamSocial[] }): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-6">
      <Link href="/brief" className={cn(PILL_CLASS, "border-border/70 text-foreground hover:border-accent hover:text-accent")}>
        {discuss}
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
      {socials.map(({ label, href }) => {
        const Icon = SOCIAL_ICON[label];
        return (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border/70 text-foreground transition-colors hover:border-accent hover:text-accent"
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </a>
        );
      })}
    </div>
  );
}

type MemberSidebarProps = { readonly member: TeamMember; readonly priority: boolean };

export function MemberSidebar({ member, priority }: MemberSidebarProps): ReactElement {
  const t = useTranslations("about.hero");
  const locale = useLocale() as Locale;
  return (
    <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
      <div className="relative max-w-[300px]">
        <div aria-hidden="true" className="absolute -inset-4 rounded-[2.5rem] bg-accent/15 blur-2xl" />
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-border/60 bg-[#07080A] shadow-soft">
          <Image src={member.photo} alt={member.photoAlt} fill priority={priority} sizes="300px" className="object-cover" />
        </div>
      </div>
      <div className="space-y-2">
        <h2 id={`${member.id}-name`} className="font-heading text-3xl normal-case md:text-4xl">
          {member.name.split(" ").map((part, index) => (
            <span key={part} className="block">
              {index > 0 ? " " : ""}
              {part}
            </span>
          ))}
        </h2>
        <p className="text-lg font-semibold text-accent">{member.role}</p>
        {member.roleSkills.length > 0 ? <p className="text-sm font-medium text-foreground">{member.roleSkills.join(" · ")}</p> : null}
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{member.city}</p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {member.tags.map((tag) => (
          <li key={tag} className="rounded-full border border-border/60 bg-surface/60 px-3 py-1.5 text-sm text-foreground">
            {tag}
          </li>
        ))}
      </ul>
      <DownloadRow current={locale} label={t("downloadLabel")} member={member} />
      <SidebarLinks discuss={t("discuss")} socials={member.socials} />
    </aside>
  );
}
