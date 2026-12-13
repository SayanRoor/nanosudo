"use client";

// Résumé sidebar: portrait, name, role, focus tags and the record-of-service download.
import { useState, type ReactElement } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowDown, ArrowRight, Github, Linkedin, Send } from "lucide-react";

import { DEFAULT_RESUME_ORG, PROFILE, RESUME_ORGS, TAG_KEYS, getResumeFileName, getResumeHref, type ResumeOrg } from "@/features/resume";
import { locales, type Locale } from "@/i18n/config";
import { Link } from "@/i18n/routing";
import { cn } from "@/lib/cn";

const SOCIALS = [
  { label: "LinkedIn", href: PROFILE.linkedin, icon: Linkedin },
  { label: "GitHub", href: PROFILE.github, icon: Github },
  { label: "Telegram", href: PROFILE.telegram, icon: Send },
] as const;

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

function DownloadRow({ current, label }: { readonly current: Locale; readonly label: string }): ReactElement {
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
            href={getResumeHref(locale, org)}
            download={getResumeFileName(locale, org)}
            hrefLang={locale}
            type="application/pdf"
            aria-label={`${label} — ${t(`orgs.${org}`)}, ${locale.toUpperCase()}`}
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

function SidebarLinks({ discuss }: { readonly discuss: string }): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-6">
      <Link href="/brief" className={cn(PILL_CLASS, "border-border/70 text-foreground hover:border-accent hover:text-accent")}>
        {discuss}
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
      {SOCIALS.map(({ label, href, icon: Icon }) => (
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
      ))}
    </div>
  );
}

export function AboutSidebar(): ReactElement {
  const t = useTranslations("about.hero");
  const locale = useLocale() as Locale;
  return (
    <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
      <div className="relative max-w-[300px]">
        <div aria-hidden="true" className="absolute -inset-4 rounded-[2.5rem] bg-accent/15 blur-2xl" />
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-border/60 bg-[#07080A] shadow-soft">
          <Image src="/about/sayan-roor.webp" alt={t("photoAlt")} fill priority sizes="300px" className="object-cover" />
        </div>
      </div>
      <div className="space-y-2">
        <h1 className="font-heading text-3xl normal-case md:text-4xl">{t("name")}</h1>
        <p className="text-lg font-semibold text-accent">{t("role")}</p>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{t("location")}</p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {TAG_KEYS.map((key) => (
          <li key={key} className="rounded-full border border-border/60 bg-surface/60 px-3 py-1.5 text-sm text-foreground">
            {t(`tags.${key}`)}
          </li>
        ))}
      </ul>
      <DownloadRow current={locale} label={t("downloadLabel")} />
      <SidebarLinks discuss={t("discuss")} />
    </aside>
  );
}
