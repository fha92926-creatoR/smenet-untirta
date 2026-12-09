import { NextResponse } from "next/server";
import { MAX_CREDENTIAL_CHANGES } from "@/features/auth/provisioned-accounts";
import type { AuthSession } from "@/features/auth/types";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export async function GET() {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({ session: null });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ session: null });
  }

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("admin_profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.status !== "active") {
    await supabase.auth.signOut();
    return NextResponse.json({ session: null }, { status: 403 });
  }

  const session: AuthSession = {
    userId: profile.id,
    accountCode: profile.account_code,
    username: profile.username,
    displayName: profile.display_name,
    role: profile.role,
    status: profile.status,
    credentialChangesCount: profile.credential_changes_count,
    maxCredentialChanges: MAX_CREDENTIAL_CHANGES,
    signedInAt: user.last_sign_in_at ?? new Date().toISOString(),
    backendMode: "supabase",
  };

  return NextResponse.json({ session });
}
