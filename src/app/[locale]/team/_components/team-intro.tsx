"use client";

// Team page intro: heading, short description and an index of the members linking to their sections.
import type { ReactElement } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Container } from "@/components/layout/container";
import type { TeamMember } from "@/features/team";

export function TeamIntro({ team }: { readonly team: readonly TeamMember[] }): ReactElement {
  const t = useTranslations("team.hero");
  return (
    <section className="border-b border-border/60 pb-12 pt-8 md:pb-16">
      <Container className="space-y-10">
        <div className="max-w-3xl space-y-4">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-accent">{t("label")}</p>
          <h1 className="font-heading text-4xl normal-case md:text-5xl">{t("title")}</h1>
          <p className="text-lg leading-relaxed text-muted-foreground">{t("intro")}</p>
        </div>
        <nav aria-label={t("indexLabel")}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <li key={member.id}>
                <a
                  href={`#${member.id}`}
                  className="glass-card group flex h-full items-center gap-4 rounded-2xl p-3 transition-colors hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="relative block h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[#07080A]">
                    <Image src={member.photo} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                  <span className="min-w-0 space-y-1">
                    <span className="block font-heading text-base normal-case leading-snug transition-colors group-hover:text-accent">
                      {member.name.split(" ").map((part, index) => (
                        <span key={part} className="block">
                          {index > 0 ? " " : ""}
                          {part}
                        </span>
                      ))}
                    </span>
                    <span className="block text-sm leading-snug text-muted-foreground">{member.role}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </section>
  );
}
