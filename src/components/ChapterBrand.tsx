"use client";

import Link from "next/link";
import { useState } from "react";

interface ChapterBrandProps {
  href?: string;
  compact?: boolean;
}

export function ChapterBrand({ href = "/", compact = false }: ChapterBrandProps) {
  const [logoError, setLogoError] = useState(false);

  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-3 min-w-0 rounded-sm"
    >
      {!logoError ? (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded border border-[#DDD9D0] bg-white p-0.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/smenet-untirta-logo.jpg"
            alt="Logo SME Sultan Ageng Tirtayasa University Student Chapter"
            width={40}
            height={40}
            className="h-full w-full object-contain"
            onError={() => setLogoError(true)}
          />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-[#006AA6] bg-[#006AA6] font-heading text-sm font-bold tracking-tight text-white"
        >
          SME
        </span>
      )}
      <span className="flex flex-col min-w-0">
        <span className="font-heading text-base font-bold leading-tight tracking-tight text-[#1A232B] group-hover:text-[#006AA6] transition-colors truncate">
          SMENET UNTIRTA
        </span>
        {!compact && (
          <span className="text-xs leading-tight text-[#5C6975] truncate">
            Student Chapter · FT UNTIRTA
          </span>
        )}
      </span>
    </Link>
  );
}
