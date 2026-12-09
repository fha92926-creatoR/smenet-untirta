"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChapterBrand } from "./ChapterBrand";

export const OFFICIAL_INSTAGRAM_URL = "https://www.instagram.com/smenet.untirtasc/";

const PRIMARY_NAV_ITEMS = [
  { href: "/about", label: "Tentang" },
  { href: "/events", label: "Kegiatan" },
  { href: "/publications", label: "Publikasi" },
  { href: "/people", label: "Pengurus" },
  { href: "/partnerships", label: "Kemitraan" },
] as const;

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface PublicShellProps {
  children: React.ReactNode;
}

export function PublicShell({ children }: PublicShellProps) {
  const pathname = usePathname();
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const mobileMenuOpen = openedPath === pathname;
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    firstMobileLinkRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenedPath(null);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#1A232B]">
      <a href="#konten-utama" className="skip-link">
        Lewati ke konten utama
      </a>

      {/* Restrained 3px SME brand accent bar (blue + leaf green segment) */}
      <div className="flex h-1 w-full" aria-hidden="true">
        <div className="h-full w-4/5 bg-[#006AA6]" />
        <div className="h-full w-1/5 bg-[#96C239]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-[#DDD9D0] bg-[#FAF9F6]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <ChapterBrand href="/" />

          {/* Desktop Navigation: strictly 5 primary links per PRD */}
          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded px-3 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-[#EAF4FA] text-[#005282]"
                      : "text-[#2E3A44] hover:bg-[#F3F1EB] hover:text-[#006AA6]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Mobile menu toggle button */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() =>
              setOpenedPath((prev) => (prev === pathname ? null : pathname))
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="navigasi-seluler"
            aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded border border-[#C8C3B8] bg-white px-3 text-sm font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6] md:hidden"
          >
            {mobileMenuOpen ? (
              <>
                <X className="h-5 w-5" aria-hidden="true" />
                <span>Tutup</span>
              </>
            ) : (
              <>
                <Menu className="h-5 w-5" aria-hidden="true" />
                <span>Menu</span>
              </>
            )}
          </button>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            id="navigasi-seluler"
            aria-label="Navigasi utama seluler"
            className="border-t border-[#DDD9D0] bg-white px-4 py-3 md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {PRIMARY_NAV_ITEMS.map((item, idx) => {
                const active = isNavActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      ref={idx === 0 ? firstMobileLinkRef : undefined}
                      href={item.href}
                      onClick={() => setOpenedPath(null)}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-[44px] items-center rounded px-3 py-2.5 text-base font-semibold ${
                        active
                          ? "bg-[#EAF4FA] text-[#005282]"
                          : "text-[#1A232B] hover:bg-[#F3F1EB]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 border-t border-[#EAE6DD] pt-3 flex items-center justify-between text-sm">
              <Link
                href="/contact"
                onClick={() => setOpenedPath(null)}
                className="font-semibold text-[#006AA6] hover:underline py-1"
              >
                Kontak Chapter
              </Link>
              <Link
                href="/admin/login"
                onClick={() => setOpenedPath(null)}
                className="font-medium text-[#5C6975] hover:text-[#1A232B] py-1"
              >
                Portal Pengurus
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main id="konten-utama" className="flex-1">
        {children}
      </main>

      <footer className="mt-16 border-t border-[#DDD9D0] bg-[#F3F1EB] text-[#42505C]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5 space-y-3">
              <ChapterBrand href="/" />
              <p className="text-sm leading-relaxed text-[#42505C]">
                Society for Mining, Metallurgy &amp; Exploration (SME) Sultan Ageng
                Tirtayasa University Student Chapter. Media informasi kegiatan
                akademik, publikasi mahasiswa, dan kolaborasi keilmuan.
              </p>
              <p className="inline-block rounded border border-[#D6D1C7] bg-[#FAF9F6] px-2.5 py-1 text-xs text-[#5C6975]">
                Prototipe demo lokal · Data contoh tersimpan pada browser ini
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-[#1A232B]">
                Navigasi Chapter
              </h2>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <Link href="/about" className="hover:text-[#006AA6] hover:underline">
                    Tentang Chapter
                  </Link>
                </li>
                <li>
                  <Link href="/about/history" className="hover:text-[#006AA6] hover:underline">
                    Sejarah &amp; Afiliasi SME
                  </Link>
                </li>
                <li>
                  <Link href="/about/organization" className="hover:text-[#006AA6] hover:underline">
                    Struktur Organisasi
                  </Link>
                </li>
                <li>
                  <Link href="/people" className="hover:text-[#006AA6] hover:underline">
                    Pengurus &amp; Periode
                  </Link>
                </li>
                <li>
                  <Link href="/events" className="hover:text-[#006AA6] hover:underline">
                    Kegiatan &amp; Arsip
                  </Link>
                </li>
                <li>
                  <Link href="/publications" className="hover:text-[#006AA6] hover:underline">
                    Publikasi Teknis
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-[#1A232B]">
                Kontak &amp; Pengelolaan
              </h2>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <Link href="/partnerships" className="hover:text-[#006AA6] hover:underline">
                    Kemitraan &amp; Kolaborasi
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#006AA6] hover:underline">
                    Kontak Chapter
                  </Link>
                </li>
                <li>
                  <a
                    href={OFFICIAL_INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#006AA6] hover:underline"
                  >
                    <span>Instagram @smenet.untirtasc</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
                <li className="pt-2">
                  <Link
                    href="/admin/login"
                    className="inline-flex items-center rounded border border-[#C8C3B8] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
                  >
                    Masuk Portal Pengurus SMENET
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-[#DDD9D0] pt-5 flex flex-col gap-2 text-xs text-[#5C6975] sm:flex-row sm:items-center sm:justify-between">
            <p>
              SMENET UNTIRTA Student Chapter · Fakultas Teknik, Universitas Sultan
              Ageng Tirtayasa
            </p>
            <p>Divisi IT SMENET UNTIRTA · Prototipe P0 Lokal</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
