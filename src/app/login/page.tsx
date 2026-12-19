"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { CheckCircle2, KeyRound, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/shared";
import { Field } from "@/components/shared/filters";
import { createClient } from "@/lib/supabase/client";

interface LoginForm {
  email: string;
  password: string;
}

function safeNext(next: string | null) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/dashboard";
  return next;
}

function LoginFormView() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [resetSentTo, setResetSentTo] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    params.get("error") ? "Your sign-in link expired or could not be verified. Please sign in again." : null,
  );
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm<LoginForm>();

  const onSubmit = async (values: LoginForm) => {
    setErrorMsg(null);
    const supabase = createClient();

    if (mode === "forgot") {
      const email = values.email.trim();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/confirm?next=/reset-password`,
      });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setResetSentTo(email);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: values.email.trim(),
      password: values.password,
    });
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    // Route Members to /dashboard/me and Admins to /dashboard
    let destination = safeNext(params.get("next"));
    if (data.user && destination === "/dashboard") {
      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .maybeSingle();
      if (roleRow?.role === "Member") destination = "/dashboard/me";
    }

    toast.success("Welcome back");
    router.push(destination);
    router.refresh();
  };

  return (
    <div className="lotus-bg flex min-h-screen flex-col items-center justify-center p-4">
      <div className="mb-6">
        <Logo />
      </div>
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader className="text-center">
          <CardTitle className="font-serif text-2xl">{mode === "forgot" ? "Reset password" : "Sign in"}</CardTitle>
          <CardDescription>
            {mode === "forgot"
              ? "Enter your email to receive a password reset link."
              : "Sign in as a Member or Administrator to access Dhamma Lann Connect."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {resetSentTo ? (
            <div className="space-y-4 py-4 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <div>
                <p className="font-medium">Password reset email sent</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Check <span className="font-medium text-foreground">{resetSentTo}</span> and click the link to set a new password.
                </p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => { setResetSentTo(null); setMode("login"); }}>
                Back to sign in
              </Button>
            </div>
          ) : (
            <form id="login-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {errorMsg && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
                  {errorMsg}
                </div>
              )}
              <Field label="Email" htmlFor="login-email" error={errors.email?.message}>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  {...register("email", {
                    required: "Email is required",
                    pattern: { value: /\S+@\S+\.\S+/, message: "Enter a valid email address" },
                  })}
                />
              </Field>
              {mode === "login" && (
                <Field label="Password" htmlFor="login-password" error={errors.password?.message}>
                  <Input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    {...register("password", { required: "Password is required" })}
                  />
                  <div className="flex justify-end pt-0.5">
                    <button
                      type="button"
                      className="text-xs text-primary hover:underline"
                      onClick={() => {
                        setErrorMsg(null);
                        setMode("forgot");
                        void getValues("email");
                      }}
                    >
                      Forgot password?
                    </button>
                  </div>
                </Field>
              )}
              <Button id="login-submit" type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : mode === "forgot" ? (
                  <KeyRound className="mr-2 h-4 w-4" />
                ) : (
                  <LogIn className="mr-2 h-4 w-4" />
                )}
                {mode === "forgot" ? "Send reset link" : "Sign in"}
              </Button>
              {mode === "forgot" && (
                <Button type="button" variant="ghost" className="w-full" onClick={() => { setErrorMsg(null); setMode("login"); }}>
                  Back to sign in
                </Button>
              )}
            </form>
          )}
        </CardContent>
        <CardFooter className="justify-center border-t pt-4 text-sm text-muted-foreground">
          New to Dhamma Lann?{" "}
          <Link href="/signup" className="ml-1 font-medium text-primary hover:underline">
            Register as a member
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginFormView />
    </Suspense>
  );
}
