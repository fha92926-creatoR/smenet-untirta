"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";
import type { MediaAsset } from "@/features/media/types";

interface EditorialMediaProps {
  asset?: MediaAsset | null;
  aspectClass?: string;
  showCaption?: boolean;
  fallbackTitle?: string;
  className?: string;
  priority?: boolean;
}

export function EditorialMedia({
  asset,
  aspectClass = "aspect-[16/9]",
  showCaption = true,
  fallbackTitle = "Visual kegiatan belum tersedia",
  className = "",
  priority = false,
}: EditorialMediaProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const isFailed = !asset || !asset.src || failedSrc === asset.src;

  const captionText = asset
    ? asset.isIllustration
      ? asset.caption.toLowerCase().includes("foto ilustrasi")
        ? asset.caption
        : `Foto ilustrasi${asset.caption ? ` · ${asset.caption}` : ""}`
      : asset.caption
    : "";

  return (
    <figure className={`w-full ${className}`}>
      <div
        className={`relative w-full overflow-hidden rounded border border-[var(--border-hairline)] bg-[var(--paper-muted)] ${aspectClass}`}
      >
        {!isFailed && asset ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={asset.src}
            alt={asset.alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onError={() => setFailedSrc(asset.src)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-[var(--ink-muted)]">
            <ImageOff className="h-6 w-6 text-[var(--ink-muted)]" aria-hidden="true" />
            <p className="font-heading text-sm font-semibold text-[var(--ink-secondary)]">
              {asset ? "Gambar tidak dapat dimuat" : fallbackTitle}
            </p>
            {asset?.alt && (
              <p className="max-w-md text-xs text-[var(--ink-muted)]">{asset.alt}</p>
            )}
          </div>
        )}
      </div>
      {showCaption && captionText && !isFailed && (
        <figcaption className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
          {captionText}
        </figcaption>
      )}
    </figure>
  );
}
