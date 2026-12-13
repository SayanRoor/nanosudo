"use client";

// Shared heading block for the story sections of the Team page: accent label, title, optional lead.
import type { ReactElement } from "react";
import { motion } from "framer-motion";

import { fadeInUp, getViewportSettings, staggerContainer } from "../../_home/animations";

type SectionHeadingProps = {
  readonly label: string;
  readonly title: string;
  readonly description?: string;
};

export function SectionHeading({ label, title, description }: SectionHeadingProps): ReactElement {
  return (
    <motion.div
      className="max-w-2xl space-y-4"
      initial="initial"
      whileInView="animate"
      viewport={getViewportSettings(0.1)}
      variants={staggerContainer}
    >
      <motion.p className="text-xs font-bold uppercase tracking-[0.2em] text-accent" variants={fadeInUp}>
        {label}
      </motion.p>
      <motion.h2 className="font-heading text-3xl font-bold md:text-4xl" variants={fadeInUp}>
        {title}
      </motion.h2>
      {description ? (
        <motion.p className="text-base leading-relaxed text-muted-foreground md:text-lg" variants={fadeInUp}>
          {description}
        </motion.p>
      ) : null}
    </motion.div>
  );
}
