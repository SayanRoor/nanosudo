'use client';

// Team page: intro with an index of the members, then one résumé-style section per member
// (sticky sidebar with the record-of-service download, profile, employment history, education,
// skills, certificates), then the founder's personal story.
import type { ReactElement } from "react";

import { Container } from "@/components/layout/container";
import { SiteShell } from "@/components/layout/site-shell";
import type { TeamMember } from "@/features/team";
import { FounderStory } from "./_components/founder-story";
import { MemberProfile } from "./_components/member-profile";
import { MemberRecord } from "./_components/member-record";
import { MemberSidebar } from "./_components/member-sidebar";
import { TeamIntro } from "./_components/team-intro";

type TeamPageProps = { readonly team: readonly TeamMember[] };

export default function TeamPage({ team }: TeamPageProps): ReactElement {
  return (
    <SiteShell>
      <main id="main-content" className="flex flex-1 flex-col pt-24 md:pt-32">
        <TeamIntro team={team} />
        {team.map((member, index) => (
          <section key={member.id} id={member.id} aria-labelledby={`${member.id}-name`} className="scroll-mt-24 border-b border-border/60 py-section">
            <Container className="grid gap-12 lg:grid-cols-[300px_1fr] lg:gap-16">
              <MemberSidebar member={member} priority={index === 0} />
              <div className="min-w-0 space-y-14">
                <MemberProfile member={member} />
                <MemberRecord member={member} />
              </div>
            </Container>
          </section>
        ))}
        <FounderStory />
      </main>
    </SiteShell>
  );
}
