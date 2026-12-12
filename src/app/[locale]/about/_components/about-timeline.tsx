"use client";

// Experience and education timelines with diploma previews.
import type { ReactElement } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Briefcase, ExternalLink, GraduationCap, type LucideIcon } from "lucide-react";

import { Container } from "@/components/layout/container";
import { EDUCATION_PERIODS, EXPERIENCE_PERIODS, formatPeriod } from "@/features/resume";
import { cn } from "@/lib/cn";
import { fadeInUp, getViewportSettings, staggerContainer } from "../../_home/animations";
import { DocumentViewer } from "../document-viewer";
import { SectionHeading } from "./section-heading";

const UNIVERSITY_URL = "https://ku.edu.kz/";
const DIPLOMA_SIZE = { width: 1800, height: 1272 } as const;

type TimelineItem = {
  readonly id: string;
  readonly period: string;
  readonly title: string;
  readonly description: string;
  readonly current?: boolean;
  readonly faculty?: string;
  readonly university?: string;
  readonly documentBase?: string;
};

function TimelineCard({ item }: { readonly item: TimelineItem }): ReactElement {
  return (
    <motion.li className="relative pl-8" variants={fadeInUp}>
      <span
        aria-hidden="true"
        className={cn("absolute left-0 top-7 h-3 w-3 -translate-x-1/2 rounded-[3px] rotate-45 border-2 border-accent", item.current ? "bg-accent" : "bg-background")}
      />
      <article className={cn("glass-card space-y-3 rounded-2xl p-6", item.current && "border-accent/50")}>
        <span className="inline-flex rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">{item.period}</span>
        <h3 className="font-heading text-lg leading-snug md:text-xl">{item.title}</h3>
        {item.faculty ? <p className="text-sm font-medium text-foreground">{item.faculty}</p> : null}
        {item.university ? (
          <a href={UNIVERSITY_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent/80">
            {item.university}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : null}
        <p className="leading-relaxed text-muted-foreground">{item.description}</p>
        {item.documentBase ? (
          <DocumentViewer title={item.title} pdfUrl={`${item.documentBase}.pdf`} imageUrl={`${item.documentBase}.webp`} imageWidth={DIPLOMA_SIZE.width} imageHeight={DIPLOMA_SIZE.height} />
        ) : null}
      </article>
    </motion.li>
  );
}

type TimelineColumnProps = {
  readonly title: string;
  readonly icon: LucideIcon;
  readonly items: readonly TimelineItem[];
};

function TimelineColumn({ title, icon: Icon, items }: TimelineColumnProps): ReactElement {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-accent/10 p-2.5 ring-1 ring-accent/20">
          <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
        </div>
        <h3 className="font-heading text-xl md:text-2xl">{title}</h3>
      </div>
      <motion.ol
        className="ml-1.5 space-y-5 border-l border-border/60"
        initial="initial"
        whileInView="animate"
        viewport={getViewportSettings(0.1)}
        variants={staggerContainer}
      >
        {items.map((item) => (
          <TimelineCard key={item.id} item={item} />
        ))}
      </motion.ol>
    </div>
  );
}

export function AboutTimeline(): ReactElement {
  const t = useTranslations("about");
  const present = t("experience.present");
  const experience: readonly TimelineItem[] = EXPERIENCE_PERIODS.map(({ id, from, to }) => ({
    id,
    period: formatPeriod(from, to, present),
    title: t(`experience.${id}.title`),
    description: t(`experience.${id}.description`),
    current: to === null,
  }));
  const education: readonly TimelineItem[] = EDUCATION_PERIODS.map(({ id, from, to }) => ({
    id,
    period: formatPeriod(from, to, present),
    title: t(`education.${id}.title`),
    description: t(`education.${id}.description`),
    faculty: t(`education.${id}.faculty`),
    university: t(`education.${id}.university`),
    documentBase: `/documents/${id}-diploma`,
  }));

  return (
    <section className="py-section">
      <Container className="space-y-12">
        <SectionHeading label={t("sections.label")} title={t("sections.title")} />
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-10">
          <TimelineColumn title={t("sections.experience")} icon={Briefcase} items={experience} />
          <TimelineColumn title={t("sections.education")} icon={GraduationCap} items={education} />
        </div>
      </Container>
    </section>
  );
}
