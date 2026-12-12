'use client';

// About page laid out as a résumé: sticky profile sidebar with the record-of-service
// download, then profile, employment history, education and skills, then the personal story.
import type { ReactElement } from "react";

import { Container } from "@/components/layout/container";
import { SiteShell } from "@/components/layout/site-shell";
import { AboutProfile } from "./_components/about-profile";
import { AboutRecord } from "./_components/about-record";
import { AboutSidebar } from "./_components/about-sidebar";
import { AboutStory } from "./_components/about-story";

export default function AboutPage(): ReactElement {
  return (
    <SiteShell>
      <main id="main-content" className="flex flex-1 flex-col pt-24 md:pt-32">
        <section className="border-b border-border/60 py-section">
          <Container className="grid gap-12 lg:grid-cols-[300px_1fr] lg:gap-16">
            <AboutSidebar />
            <div className="min-w-0 space-y-14">
              <AboutProfile />
              <AboutRecord />
            </div>
          </Container>
        </section>
        <AboutStory />
      </main>
    </SiteShell>
  );
}
