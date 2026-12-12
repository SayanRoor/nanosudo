"use client";

// About page hero: who I am, key facts, resume download and a studio portrait.
import type { ReactElement } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Github, GraduationCap, Linkedin, MapPin, Send, Terminal } from "lucide-react";

import { Container } from "@/components/layout/container";
import { PROFILE } from "@/features/resume";
import type { Locale } from "@/i18n/config";
import { Link } from "@/i18n/routing";
import { ResumeDownloadLink, SECONDARY_BUTTON_CLASS } from "./resume-download-link";

const FACTS = [
  { id: "since", icon: Terminal },
  { id: "degree", icon: GraduationCap },
  { id: "location", icon: MapPin },
] as const;

const SOCIALS = [
  { label: "LinkedIn", href: PROFILE.linkedin, icon: Linkedin },
  { label: "GitHub", href: PROFILE.github, icon: Github },
  { label: "Telegram", href: PROFILE.telegram, icon: Send },
] as const;

const SOCIAL_CLASS =
  "flex h-10 w-10 items-center justify-center rounded-xl border border-border/60 bg-muted/20 text-foreground transition-all hover:-translate-y-0.5 hover:border-accent hover:bg-accent/5 hover:text-accent";

function HeroPortrait({ alt, status }: { readonly alt: string; readonly status: string }): ReactElement {
  return (
    <div className="relative mx-auto w-full max-w-sm animate-fade-in-up-delay-2 lg:max-w-md">
      <div aria-hidden="true" className="absolute -inset-6 rounded-[3rem] bg-accent/20 blur-3xl" />
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-border/60 bg-[#07080A] shadow-soft">
        <Image
          src="/about/sayan-roor-nanosudo.webp"
          alt={alt}
          fill
          priority
          sizes="(max-width: 1024px) 384px, 448px"
          className="object-cover"
        />
        <div className="absolute bottom-4 left-4 flex items-center gap-2.5 rounded-full border border-white/15 bg-black/55 px-4 py-2 text-xs font-medium text-white backdrop-blur-md">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full rounded-full bg-[#4ADE80] opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4ADE80]" />
          </span>
          {status}
        </div>
      </div>
    </div>
  );
}

function HeroFacts(): ReactElement {
  const t = useTranslations("about.hero.facts");
  return (
    <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
      {FACTS.map(({ id, icon: Icon }) => (
        <li key={id} className="glass-card flex items-start gap-3 rounded-2xl p-4 text-sm leading-snug text-foreground">
          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          {t(id)}
        </li>
      ))}
    </ul>
  );
}

function HeroActions({ locale }: { readonly locale: Locale }): ReactElement {
  const t = useTranslations("about.hero");
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-center">
      <ResumeDownloadLink locale={locale} label={t("downloadResume")} />
      <Link href="/brief" className={SECONDARY_BUTTON_CLASS}>
        {t("discuss")}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
      <div className="flex items-center gap-2">
        {SOCIALS.map(({ label, href, icon: Icon }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={SOCIAL_CLASS}>
            <Icon className="h-4 w-4" aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  );
}

export function AboutHero(): ReactElement {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  return (
    <section className="relative overflow-hidden border-b border-border/60 py-section">
      <Container className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div className="space-y-7">
          <p className="text-xs font-bold uppercase tracking-[0.32em] text-accent animate-fade-in-up">
            {t("about.hero.label")}
          </p>
          <h1 className="font-heading text-4xl text-balance md:text-5xl lg:text-6xl animate-fade-in-up-delay-1">
            {t("about.hero.title")}
          </h1>
          <div className="space-y-3 animate-fade-in-up-delay-2">
            <p className="text-base font-semibold text-foreground md:text-lg">
              {t("about.hero.name")} <span className="font-normal text-muted-foreground">· {t("home.hero.subtitle")}</span>
            </p>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">{t("about.hero.description")}</p>
          </div>
          <div className="space-y-7 animate-fade-in-up-delay-3">
            <HeroFacts />
            <HeroActions locale={locale} />
          </div>
        </div>
        <HeroPortrait alt={t("about.hero.photoAlt")} status={t("about.hero.status")} />
      </Container>
    </section>
  );
}
