"use client";

import {
  ArrowUpRight,
  Calendar,
  Clock,
  FileText,
  GitBranch,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { ChapterBrand } from "@/components/ChapterBrand";
import { StatusBadge } from "@/components/StatusBadge";
import {
  hasRecentBanNotice,
  logoutCurrentSession,
} from "@/features/auth/service";
import {
  canPublishOrDelete,
  getRoleShortLabel,
  isSuperadminRole,
  type AuthSession,
} from "@/features/auth/types";
import { useAuthSession } from "@/features/auth/use-auth-session";
import { useLiveWibClock } from "@/lib/use-live-wib-clock";

interface AdminShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode | ((session: AuthSession) => React.ReactNode);
}

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, loading } = useAuthSession();
  const clock = useLiveWibClock();

  useEffect(() => {
    if (!loading && !session) {
      router.replace(
        hasRecentBanNotice() ? "/admin/login?banned=1" : "/admin/login",
      );
    }
  }, [loading, session, router]);

  const handleLogout = async () => {
    await logoutCurrentSession();
    router.replace("/admin/login");
  };

  if (loading || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-4 text-sm text-[#5C6975]">
        Memeriksa sesi akun resmi SMENET...
      </div>
    );
  }

  const navItems = [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/events", label: "Kegiatan", icon: Calendar },
    { href: "/admin/publications", label: "Publikasi", icon: FileText },
    { href: "/admin/media", label: "Media", icon: ImageIcon },
    ...(canPublishOrDelete(session.role)
      ? [{ href: "/admin/organization", label: "Struktur", icon: GitBranch }]
      : []),
    ...(isSuperadminRole(session.role)
      ? [{ href: "/admin/users", label: "40 Akun", icon: Users }]
      : []),
    { href: "/admin/account", label: "Akun Saya", icon: KeyRound },
  ];

  const roleTone =
    session.role === "superadmin"
      ? "blue"
      : session.role === "admin"
        ? "open"
        : "past";

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#1A232B]">
      <a href="#konten-admin" className="skip-link">
        Lewati ke konten admin
      </a>

      <div className="flex h-1 w-full" aria-hidden="true">
        <div className="h-full w-4/5 bg-[#006AA6]" />
        <div className="h-full w-1/5 bg-[#96C239]" />
      </div>

      {/* Compact Admin Header */}
      <header className="sticky top-0 z-40 border-b border-[#DDD9D0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <ChapterBrand href="/admin/dashboard" compact />
            <StatusBadge
              label={getRoleShortLabel(session.role)}
              tone={roleTone}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="hidden text-xs text-[#42505C] sm:inline">
              <strong className="font-mono text-[#1A232B]">
                @{session.username}
              </strong>{" "}
              · Ubah {session.credentialChangesCount}/
              {session.maxCredentialChanges}
            </span>
            <Link
              href="/"
              className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#C8C3B8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#1A232B] hover:border-[#006AA6] hover:text-[#006AA6]"
            >
              <span>Situs publik</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[#C8C3B8] bg-white px-3 py-1.5 text-xs font-semibold text-[#7A2020] hover:border-[#7A2020] hover:bg-[#FDF2F2]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Module Navigation Bar */}
        <nav
          aria-label="Navigasi portal pengurus"
          className="border-t border-[#EAE6DD] bg-[#FAF9F6]"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 overflow-x-auto">
            <div className="flex items-center gap-1 py-1.5">
              {navItems.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-[38px] items-center gap-1 rounded px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:gap-1.5 sm:px-3 sm:text-sm ${
                      active
                        ? "bg-[#006AA6] text-white"
                        : "text-[#2E3A44] hover:bg-[#ECEAE2] hover:text-[#1A232B]"
                    }`}
                  >
                    <Icon
                      className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4"
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <p className="hidden items-center gap-1.5 text-xs text-[#42505C] whitespace-nowrap tabular-nums lg:inline-flex">
              <Clock className="h-3.5 w-3.5 text-[#006AA6]" aria-hidden="true" />
              <span>
                {session.backendMode === "supabase"
                  ? `Supabase · ${clock.compactLabel}`
                  : clock.compactLabel}
              </span>
            </p>
          </div>
        </nav>
      </header>

      <main
        id="konten-admin"
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8"
      >
        <div className="mb-6 flex flex-col gap-3 border-b border-[#DDD9D0] pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h1 className="font-editorial text-3xl font-normal leading-[1.1] text-[#1A232B] sm:text-[2.5rem]">
              {title}
            </h1>
            {subtitle && (
              <p className="text-base font-normal leading-[1.6] text-[#42505C]">
                {subtitle}
              </p>
            )}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>

        {typeof children === "function" ? children(session) : children}
      </main>
    </div>
  );
}
