import React from "react";

export type BadgeTone = "open" | "closed" | "draft" | "info" | "past" | "blue";

const TONE_CLASSES: Record<BadgeTone, string> = {
  open: "bg-[#EEF6E4] text-[#2F5B12] border-[#C6DDA7]",
  closed: "bg-[#FDF3E3] text-[#7A4906] border-[#E7CB97]",
  draft: "bg-[#EEF0F2] text-[#3F4D59] border-[#CFD6DD]",
  info: "bg-[#EAF4FA] text-[#005282] border-[#BCDCEE]",
  past: "bg-[#F3F1EB] text-[#42505C] border-[#D6D1C7]",
  blue: "bg-[#EAF4FA] text-[#005282] border-[#BCDCEE]",
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  open: "bg-[#507B1B]",
  closed: "bg-[#B26B09]",
  draft: "bg-[#5C6975]",
  info: "bg-[#006AA6]",
  past: "bg-[#6C7781]",
  blue: "bg-[#006AA6]",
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
