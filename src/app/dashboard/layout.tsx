import { DashboardShell } from "@/components/layout/dashboard-shell";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  const claims = data?.claims as Record<string, unknown> | undefined;
  const authUser = claims
    ? {
        email: typeof claims.email === "string" ? claims.email : undefined,
        fullName:
          typeof (claims.user_metadata as Record<string, unknown> | undefined)?.full_name === "string"
            ? ((claims.user_metadata as Record<string, unknown>).full_name as string)
            : undefined,
      }
    : undefined;

  return <DashboardShell authUser={authUser}>{children}</DashboardShell>;
}
