"use client";

// The founder's personal story (how Sayan became a developer) and the way he thinks about work.
import type { ReactElement, ReactNode } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { ExternalLink } from "lucide-react";

import { Container } from "@/components/layout/container";
import { fadeInUp, getViewportSettings } from "../../_home/animations";
import { SectionHeading } from "./section-heading";

const COMPANY_LINK_CLASS =
  "inline-flex items-center gap-1 font-semibold text-foreground transition-colors hover:text-accent";

function companyLink(href: string): (chunks: ReactNode) => ReactElement {
  const CompanyLink = (chunks: ReactNode): ReactElement => (
    <a href={href} target="_blank" rel="noopener noreferrer" className={COMPANY_LINK_CLASS}>
      {chunks}
      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
  return CompanyLink;
}

const COMPANY_TAGS = {
  kaz: companyLink("https://www.kazatomprom.kz/"),
  alt: companyLink("https://www.altynalmas.kz/"),
  sk: companyLink("https://sk.kz/"),
};

function StoryBlock(): ReactElement {
  const t = useTranslations("about.story");
  return (
    <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
      <SectionHeading label={t("label")} title={t("title")} />
      <motion.div
        className="space-y-5 text-base leading-relaxed text-muted-foreground md:text-lg"
        initial="initial"
        whileInView="animate"
        viewport={getViewportSettings(0.1)}
        variants={fadeInUp}
      >
        <p>{t.rich("p1", COMPANY_TAGS)}</p>
        <p>{t("p2")}</p>
        <p>{t("p3")}</p>
        <p className="font-medium text-foreground">{t("p4")}</p>
      </motion.div>
    </div>
  );
}

function PhilosophyBlock(): ReactElement {
  const t = useTranslations("about.philosophy");
  return (
    <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
      <div className="space-y-8">
        <SectionHeading label={t("label")} title={t("title")} />
        <blockquote className="glass-card space-y-2 rounded-2xl border-l-4 border-l-accent p-6">
          <p className="font-heading text-xl uppercase leading-tight text-foreground md:text-2xl">{t("highlight1")}</p>
          <p className="font-heading text-xl uppercase leading-tight text-accent md:text-2xl">{t("highlight2")}</p>
        </blockquote>
      </div>
      <motion.div
        className="space-y-5 leading-relaxed text-muted-foreground"
        initial="initial"
        whileInView="animate"
        viewport={getViewportSettings(0.1)}
        variants={fadeInUp}
      >
        <p className="text-lg font-semibold text-foreground">{t("age")}</p>
        {(["p1", "p2", "p3", "p4", "p5"] as const).map((key) => (
          <p key={key}>{t(key)}</p>
        ))}
        <p className="italic">{t("p6")}</p>
      </motion.div>
    </div>
  );
}

export function FounderStory(): ReactElement {
  return (
    <section className="py-section">
      <Container className="space-y-20 md:space-y-28">
        <StoryBlock />
        <PhilosophyBlock />
      </Container>
    </section>
  );
}
