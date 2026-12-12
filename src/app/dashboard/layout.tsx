import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    redirect("/login");
  }

  const claims = data.claims as Record<string, unknown>;
  const email = typeof claims.email === "string" ? claims.email : undefined;
  const meta = claims.user_metadata as Record<string, unknown> | undefined;
  const fullName = typeof meta?.full_name === "string" ? meta.full_name : undefined;

  return <DashboardShell authUser={{ email, fullName }}>{children}</DashboardShell>;
}
