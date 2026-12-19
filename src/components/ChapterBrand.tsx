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
        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded border border-[var(--border-hairline)] bg-[var(--surface)] p-0.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/smenet-untirta-logo.png"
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
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-[var(--sme-blue)] bg-[var(--sme-blue)] font-heading text-sm font-bold tracking-tight text-white"
        >
          SME
        </span>
      )}
      <span className="flex flex-col min-w-0">
        <span className="text-base font-semibold leading-tight tracking-tight text-[var(--ink)] group-hover:text-[var(--sme-blue)] transition-colors truncate">
          SMENET UNTIRTA
        </span>
        {!compact && (
          <span className="text-xs leading-tight text-[var(--ink-muted)] truncate">
            Student Chapter · FT UNTIRTA
          </span>
        )}
      </span>
    </Link>
  );
}
