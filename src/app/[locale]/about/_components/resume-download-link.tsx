"use client";

// Download link for the localized PDF resume (served by /api/resume/[locale]).
import type { ReactElement } from "react";
import { Download } from "lucide-react";

import { getResumeFileName, getResumeHref } from "@/features/resume";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

type ResumeDownloadLinkProps = {
  readonly locale: Locale;
  readonly label: string;
  readonly className?: string;
};

export const PRIMARY_BUTTON_CLASS =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold normal-case text-accent-foreground shadow-soft transition-all hover:bg-accent/90 hover:text-accent-foreground hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]";

export const SECONDARY_BUTTON_CLASS =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-border/80 px-6 py-3.5 text-sm font-semibold normal-case text-foreground transition-all hover:border-accent hover:bg-accent/5 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]";

export function ResumeDownloadLink({ locale, label, className }: ResumeDownloadLinkProps): ReactElement {
  return (
    <a
      href={getResumeHref(locale)}
      download={getResumeFileName(locale)}
      type="application/pdf"
      className={cn(PRIMARY_BUTTON_CLASS, className)}
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      {label}
    </a>
  );
}
