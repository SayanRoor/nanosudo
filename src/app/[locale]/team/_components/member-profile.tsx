"use client";

// Résumé intro of a team member: lead paragraph, what they do, and how past experience maps to client tasks.
import type { ReactElement, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";

import type { TeamMember } from "@/features/team";

export function ResumeLabel({ children }: { readonly children: ReactNode }): ReactElement {
  return <h3 className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-accent">{children}</h3>;
}

function FocusList({ items }: { readonly items: TeamMember["focus"] }): ReactElement {
  const t = useTranslations("about.focus");
  return (
    <section className="space-y-5">
      <ResumeLabel>{t("label")}</ResumeLabel>
      <ul className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item} className="relative pl-5 leading-relaxed text-foreground">
            <span aria-hidden="true" className="absolute left-0 top-[0.6em] h-1.5 w-1.5 rotate-45 rounded-[1px] bg-accent" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function MatchTable({ rows }: { readonly rows: TeamMember["match"] }): ReactElement {
  const t = useTranslations("about.match");
  return (
    <section className="space-y-5">
      <ResumeLabel>{t("label")}</ResumeLabel>
      <div className="glass-card overflow-hidden rounded-2xl">
        <table className="w-full border-collapse text-left">
          <thead className="hidden sm:table-header-group">
            <tr className="border-b border-border/60">
              {(["colSkill", "colNeed"] as const).map((key) => (
                <th key={key} scope="col" className="w-1/2 px-6 py-4 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  {t(key)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.skill} className="flex flex-col border-b border-border/60 last:border-b-0 sm:table-row">
                <td className="px-6 pb-1 pt-4 align-top leading-relaxed text-foreground sm:py-4">{row.skill}</td>
                <td className="px-6 pb-4 pt-1 align-top font-semibold leading-relaxed text-accent sm:py-4">
                  <span className="flex gap-2.5">
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                    {row.need}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function MemberProfile({ member }: { readonly member: TeamMember }): ReactElement {
  return (
    <>
      <p className="border-l-2 border-accent pl-6 text-lg leading-relaxed text-foreground md:text-xl md:leading-relaxed">{member.lead}</p>
      <FocusList items={member.focus} />
      <MatchTable rows={member.match} />
    </>
  );
}
