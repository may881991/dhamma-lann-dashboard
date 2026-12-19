import { DashboardShell, type AuthUserInfo } from "@/components/layout/dashboard-shell";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  let authUser: AuthUserInfo | undefined;

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.auth.getClaims();

      const claims = data?.claims as Record<string, unknown> | undefined;
      if (claims) {
        authUser = {
          email: typeof claims.email === "string" ? claims.email : undefined,
          fullName:
            typeof (claims.user_metadata as Record<string, unknown> | undefined)?.full_name === "string"
              ? ((claims.user_metadata as Record<string, unknown>).full_name as string)
              : undefined,
        };
      }
    } catch (err) {
      console.error("DashboardLayout failed to load Supabase session:", err);
    }
  }

  return <DashboardShell authUser={authUser}>{children}</DashboardShell>;
}
