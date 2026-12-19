"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/shared";
import { Field } from "@/components/shared/filters";
import { createClient } from "@/lib/supabase/client";

interface SuperAdminRegisterForm {
  inviteToken: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

function SuperAdminRegisterView() {
  const router = useRouter();
  const params = useSearchParams();
  const urlToken = params.get("token") ?? "";
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<SuperAdminRegisterForm>({
    defaultValues: { inviteToken: urlToken },
  });

  const onSubmit = async (values: SuperAdminRegisterForm) => {
    setErrorMsg(null);
    const token = values.inviteToken.trim();
    if (!token) {
      setErrorMsg("An invite token is required to register as a Super Admin.");
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: values.email.trim(),
      password: values.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
        data: {
          full_name: values.fullName.trim(),
          phone: values.phone.trim(),
          invite_token: token,
        },
      },
    });

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    if (data.session) {
      toast.success("Super Admin account created", {
        description: "You are now signed in with Super Admin access.",
      });
      router.push("/dashboard");
      router.refresh();
      return;
    }

    setConfirmationEmail(values.email.trim());
  };

  return (
    <div className="lotus-bg flex min-h-screen flex-col items-center justify-center p-4 py-8">
      <div className="mb-6">
        <Logo />
      </div>
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader className="text-center">
          <span className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <ShieldCheck className="h-3.5 w-3.5" /> Invite-only registration
          </span>
          <CardTitle className="font-serif text-2xl">Register Super Admin</CardTitle>
          <CardDescription>
            Create a Super Admin account using your single-use invite link.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {confirmationEmail ? (
            <div className="space-y-4 py-4 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <div>
                <p className="font-medium">Check your email to confirm</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  We sent a confirmation link to <span className="font-medium text-foreground">{confirmationEmail}</span>. Your <strong>Super Admin</strong> role has been assigned and will activate as soon as you confirm and sign in.
                </p>
              </div>
              <Button asChild variant="outline" className="w-full">
                <Link href="/login">Go to sign in</Link>
              </Button>
            </div>
          ) : (
            <form id="super-admin-register-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {errorMsg && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
                  {errorMsg}
                </div>
              )}
              {!urlToken && (
                <Field label="Invite token" htmlFor="sa-token" error={errors.inviteToken?.message}>
                  <Input
                    id="sa-token"
                    placeholder="Paste your invite token"
                    {...register("inviteToken", { required: "Invite token is required" })}
                  />
                </Field>
              )}
              <Field label="Full name" htmlFor="sa-name" error={errors.fullName?.message}>
                <Input
                  id="sa-name"
                  autoComplete="name"
                  placeholder="e.g. May Thinzar Oo"
                  {...register("fullName", { required: "Full name is required" })}
                />
              </Field>
              <Field label="Email" htmlFor="sa-email" error={errors.email?.message}>
                <Input
                  id="sa-email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@example.com"
                  {...register("email", {
                    required: "Email is required",
                    pattern: { value: /\S+@\S+\.\S+/, message: "Enter a valid email address" },
                  })}
                />
              </Field>
              <Field label="Phone number" htmlFor="sa-phone">
                <Input
                  id="sa-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="e.g. +95 9 123 4567"
                  {...register("phone")}
                />
              </Field>
              <Field label="Password" htmlFor="sa-password" error={errors.password?.message}>
                <Input
                  id="sa-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 6, message: "Password must be at least 6 characters" },
                  })}
                />
              </Field>
              <Field label="Confirm password" htmlFor="sa-confirm" error={errors.confirmPassword?.message}>
                <Input
                  id="sa-confirm"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (v) => v === watch("password") || "Passwords do not match",
                  })}
                />
              </Field>
              <Button id="sa-submit" type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                Register as Super Admin
              </Button>
            </form>
          )}
        </CardContent>
        <CardFooter className="justify-center border-t pt-4 text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="ml-1 font-medium text-primary hover:underline">
            Sign in
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function SuperAdminRegisterPage() {
  return (
    <Suspense>
      <SuperAdminRegisterView />
    </Suspense>
  );
}
