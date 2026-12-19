"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthSession } from "@/features/auth/use-auth-session";

export default function AdminIndexRedirect() {
  const router = useRouter();
  const { session, loading } = useAuthSession();

  useEffect(() => {
    if (loading) return;
    if (session) {
      router.replace("/admin/dashboard");
    } else {
      router.replace("/admin/login");
    }
  }, [loading, session, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--paper)] text-sm text-[var(--ink-muted)]">
      Mengarahkan ke portal pengurus...
    </div>
  );
}
