"use client";

// Tech stack grouped by area, plus a shortcut to the case studies.
import type { ReactElement } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";

import { GlyphAi, GlyphCode, GlyphLaunch, GlyphLayers, GlyphLink, type NanoGlyph } from "@/components/icons/nano";
import { Container } from "@/components/layout/container";
import { SKILL_GROUPS, type SkillGroup, type SkillGroupId } from "@/features/resume";
import { Link } from "@/i18n/routing";
import { fadeInUp, getViewportSettings, staggerContainer } from "../../_home/animations";
import { SectionHeading } from "./section-heading";

const GROUP_GLYPHS: Readonly<Record<SkillGroupId, NanoGlyph>> = {
  frontend: GlyphCode,
  backend: GlyphLayers,
  ai: GlyphAi,
  integrations: GlyphLink,
  devops: GlyphLaunch,
};

function StackCard({ group, title }: { readonly group: SkillGroup; readonly title: string }): ReactElement {
  const Glyph = GROUP_GLYPHS[group.id];
  return (
    <motion.article className="glass-card space-y-5 rounded-2xl p-6 transition-colors hover:border-accent/50" variants={fadeInUp}>
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 ring-1 ring-accent/20">
          <Glyph size={30} className="text-foreground" />
        </div>
        <h3 className="font-heading text-lg">{title}</h3>
      </div>
      <ul className="flex flex-wrap gap-2">
        {group.skills.map((skill) => (
          <li key={skill} className="rounded-lg border border-border/60 bg-surface/60 px-3 py-1.5 text-sm text-foreground">
            {skill}
          </li>
        ))}
      </ul>
    </motion.article>
  );
}

export function AboutStack(): ReactElement {
  const t = useTranslations();
  return (
    <section className="border-y border-border/60 bg-surface/30 py-section">
      <Container className="space-y-12">
        <SectionHeading label={t("about.stack.label")} title={t("about.stack.title")} description={t("about.stack.description")} />
        <motion.div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          initial="initial"
          whileInView="animate"
          viewport={getViewportSettings(0.1)}
          variants={staggerContainer}
        >
          {SKILL_GROUPS.map((group) => (
            <StackCard key={group.id} group={group} title={t(`about.stack.groups.${group.id}`)} />
          ))}
          <motion.div variants={fadeInUp}>
            <Link
              href="/cases"
              className="group flex h-full min-h-32 items-center justify-between gap-4 rounded-2xl border border-dashed border-accent/50 bg-accent/5 p-6 font-semibold text-foreground transition-colors hover:border-accent hover:bg-accent/10 hover:text-accent"
            >
              {t("common.cta.viewAllCases")}
              <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
