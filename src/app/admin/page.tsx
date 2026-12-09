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
    <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-sm text-[#5C6975]">
      Mengarahkan ke portal pengurus...
    </div>
  );
}
