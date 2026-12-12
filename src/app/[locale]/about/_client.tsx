'use client';

// About page: hero with portrait and resume download, timelines, stack, story, resume band.
import type { ReactElement } from "react";

import { SiteShell } from "@/components/layout/site-shell";
import { AboutHero } from "./_components/about-hero";
import { AboutResumeCta } from "./_components/about-resume-cta";
import { AboutStack } from "./_components/about-stack";
import { AboutStory } from "./_components/about-story";
import { AboutTimeline } from "./_components/about-timeline";

export default function AboutPage(): ReactElement {
  return (
    <SiteShell>
      <main id="main-content" className="flex flex-1 flex-col pt-24 md:pt-32">
        <AboutHero />
        <AboutTimeline />
        <AboutStack />
        <AboutStory />
        <AboutResumeCta />
      </main>
    </SiteShell>
  );
}
