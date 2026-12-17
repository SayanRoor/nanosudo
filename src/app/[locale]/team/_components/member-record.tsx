"use client";

// Résumé body of a team member: employment history with work sites, education with diploma
// previews, skills, languages and certificates with verification links.
import type { ReactElement } from "react";
import { useTranslations } from "next-intl";
import { ExternalLink } from "lucide-react";

import { formatCertificateDate, getCertificateProof, type Certificate, type SiteLink } from "@/features/resume";
import type { TeamEducation, TeamJob, TeamMember } from "@/features/team";
import { DocumentViewer } from "../document-viewer";
import { ResumeLabel } from "./member-profile";

const DIPLOMA_SIZE = { width: 1800, height: 1272 } as const;
const PERIOD_CLASS = "font-mono text-xs tracking-wide text-muted-foreground";
const CHIP_CLASS = "rounded-full border border-border/60 bg-surface/60 px-3 py-1.5 text-sm text-foreground";
const ITEM_TITLE_CLASS = "font-heading text-lg normal-case leading-snug";

function CareerRow({ job }: { readonly job: TeamJob }): ReactElement {
  return (
    <li className="grid gap-x-8 gap-y-2 border-b border-border/60 py-6 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[150px_1fr]">
      <p className={`${PERIOD_CLASS} sm:pt-1`}>{job.when}</p>
      <div className="space-y-1.5">
        <h4 className={ITEM_TITLE_CLASS}>{job.title}</h4>
        {job.skills?.length ? <p className="text-sm font-medium text-accent">{job.skills.join(" · ")}</p> : null}
        <p className="text-muted-foreground">{job.org}</p>
        {job.points.length > 0 ? (
          <ul className="space-y-1 pt-1.5">
            {job.points.map((point) => (
              <li key={point} className="relative pl-5 text-sm leading-relaxed text-foreground/90">
                <span aria-hidden="true" className="absolute left-0 top-[0.65em] h-1.5 w-1.5 rounded-full border border-accent" />
                {point}
              </li>
            ))}
          </ul>
        ) : null}
        {job.sites ? <WorkSites label={job.sites.label} links={job.sites.links} /> : null}
      </div>
    </li>
  );
}

function WorkSites({ label, links }: { readonly label: string; readonly links: readonly SiteLink[] }): ReactElement {
  return (
    <div className="space-y-2.5 pt-3">
      <p className="text-sm text-muted-foreground">{label}</p>
      <ul className="flex flex-wrap gap-2">
        {links.map((site) => (
          <li key={site.url}>
            <a href={site.url} target="_blank" rel="noopener noreferrer" className={`${CHIP_CLASS} inline-flex items-center gap-1.5 transition-colors hover:border-accent hover:text-accent`}>
              {site.label}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CertificateList({ certificates }: { readonly certificates: readonly Certificate[] }): ReactElement {
  const t = useTranslations("about.certificates");
  return (
    <section className="space-y-6">
      <ResumeLabel>{t("label")}</ResumeLabel>
      <ol>
        {certificates.map((certificate) => (
          <li key={certificate.id} className="grid gap-x-8 gap-y-1 border-b border-border/60 py-4 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[1fr_auto]">
            <div className="min-w-0 space-y-1">
              <h4 className="font-heading text-base normal-case leading-snug">{certificate.title}</h4>
              {certificate.url ? (
                <a href={certificate.url} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1.5 break-all font-mono text-xs text-accent hover:text-accent/80">
                  {getCertificateProof(certificate, t("number"))}
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <p className="font-mono text-xs text-muted-foreground">{getCertificateProof(certificate, t("number"))}</p>
              )}
            </div>
            <p className={`${PERIOD_CLASS} sm:pt-1 sm:text-right`}>
              {certificate.issuer} · {formatCertificateDate(certificate.date)}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function EducationItem({ item }: { readonly item: TeamEducation }): ReactElement {
  return (
    <li className="space-y-1.5">
      <p className={PERIOD_CLASS}>{item.period}</p>
      <h4 className={ITEM_TITLE_CLASS}>{item.title}</h4>
      {item.orgUrl ? (
        <a href={item.orgUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent/80">
          {item.org}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      ) : (
        <p className="text-sm font-medium text-foreground">{item.org}</p>
      )}
      {item.note ? <p className="text-sm text-muted-foreground">{item.note}</p> : null}
      {item.documentId ? (
        <DocumentViewer title={item.title} pdfUrl={`/documents/${item.documentId}-diploma.pdf`} imageUrl={`/documents/${item.documentId}-diploma.webp`} imageWidth={DIPLOMA_SIZE.width} imageHeight={DIPLOMA_SIZE.height} />
      ) : null}
    </li>
  );
}

function ChipSection({ label, items }: { readonly label: string; readonly items: readonly string[] }): ReactElement {
  return (
    <section className="space-y-5">
      <ResumeLabel>{label}</ResumeLabel>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item} className={CHIP_CLASS}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export function MemberRecord({ member }: { readonly member: TeamMember }): ReactElement {
  const t = useTranslations("about");
  const tTeam = useTranslations("team");
  return (
    <>
      <section className="space-y-6">
        <ResumeLabel>{t("career.label")}</ResumeLabel>
        {member.careerSkills.length > 0 ? (
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{tTeam("careerSkills")}</p>
            <p className="font-medium text-accent">{member.careerSkills.join(" · ")}</p>
          </div>
        ) : null}
        <ol>
          {member.jobs.map((job) => (
            <CareerRow key={`${job.when}-${job.org}`} job={job} />
          ))}
        </ol>
      </section>
      <div className="grid gap-12 md:grid-cols-2">
        <section className="space-y-5">
          <ResumeLabel>{t("education.label")}</ResumeLabel>
          <ul className="space-y-6">
            {member.education.map((item) => (
              <EducationItem key={`${item.period}-${item.title}`} item={item} />
            ))}
          </ul>
        </section>
        <div className="space-y-10">
          <ChipSection label={t("skills.label")} items={member.skills} />
          {member.languages.length > 0 ? <ChipSection label={t("languages.label")} items={member.languages} /> : null}
        </div>
      </div>
      {member.certificates.length > 0 ? <CertificateList certificates={member.certificates} /> : null}
    </>
  );
}
