import React from "react";

export type BadgeTone = "open" | "closed" | "draft" | "info" | "past" | "blue";

const TONE_CLASSES: Record<BadgeTone, string> = {
  open: "bg-[var(--sme-green-soft)] text-[var(--sme-green-text)] border-[var(--sme-green-border)]",
  closed: "bg-[var(--paper-muted)] text-[var(--ink-secondary)] border-[var(--border-strong)]",
  draft: "bg-[var(--paper-muted)] text-[var(--ink-secondary)] border-[var(--border-hairline)]",
  info: "bg-[var(--sme-blue-soft)] text-[var(--sme-blue-text)] border-[var(--sme-blue-border)]",
  past: "bg-[var(--paper-muted)] text-[var(--ink-secondary)] border-[var(--border-strong)]",
  blue: "bg-[var(--sme-blue-soft)] text-[var(--sme-blue-text)] border-[var(--sme-blue-border)]",
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  open: "bg-[var(--sme-green)]",
  closed: "bg-[var(--sme-blue-dark)]",
  draft: "bg-[var(--ink-muted)]",
  info: "bg-[var(--sme-blue)]",
  past: "bg-[var(--ink-secondary)]",
  blue: "bg-[var(--sme-blue)]",
};

interface StatusBadgeProps {
  label: string;
  tone: BadgeTone;
  className?: string;
}

export function StatusBadge({ label, tone, className = "" }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full shrink-0 ${DOT_CLASSES[tone]}`}
      />
      <span>{label}</span>
    </span>
  );
}
