"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { CheckCircle2, Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/shared";
import { Field } from "@/components/shared/filters";
import { createClient } from "@/lib/supabase/client";

interface SignupForm {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function SignupPage() {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<SignupForm>();

  const onSubmit = async (values: SignupForm) => {
    setErrorMsg(null);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: values.email.trim(),
      password: values.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
        data: {
          full_name: values.fullName.trim(),
        },
      },
    });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    if (data.session) {
      toast.success("Account created");
      router.push("/dashboard");
      router.refresh();
      return;
    }
    setConfirmationEmail(values.email.trim());
  };

  return (
    <div className="lotus-bg flex min-h-screen flex-col items-center justify-center p-4">
      <div className="mb-6">
        <Logo />
      </div>
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader className="text-center">
          <CardTitle className="font-serif text-2xl">Create account</CardTitle>
          <CardDescription>Join Dhamma Lann Connect to access the dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          {confirmationEmail ? (
            <div className="space-y-4 py-4 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <div>
                <p className="font-medium">Check your email</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  We sent a confirmation link to <span className="font-medium text-foreground">{confirmationEmail}</span>. Open it to finish signing in.
                </p>
              </div>
              <Button asChild variant="outline" className="w-full">
                <Link href="/login">Back to sign in</Link>
              </Button>
            </div>
          ) : (
            <form id="signup-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {errorMsg && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
                  {errorMsg}
                </div>
              )}
              <Field label="Full name" htmlFor="signup-name" error={errors.fullName?.message}>
                <Input
                  id="signup-name"
                  autoComplete="name"
                  placeholder="e.g. Daw Khin Myat Noe"
                  {...register("fullName", { required: "Full name is required" })}
                />
              </Field>
              <Field label="Email" htmlFor="signup-email" error={errors.email?.message}>
                <Input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  {...register("email", {
                    required: "Email is required",
                    pattern: { value: /\S+@\S+\.\S+/, message: "Enter a valid email address" },
                  })}
                />
              </Field>
              <Field label="Password" htmlFor="signup-password" error={errors.password?.message}>
                <Input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 6, message: "Password must be at least 6 characters" },
                  })}
                />
              </Field>
              <Field label="Confirm password" htmlFor="signup-confirm" error={errors.confirmPassword?.message}>
                <Input
                  id="signup-confirm"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (v) => v === watch("password") || "Passwords do not match",
                  })}
                />
              </Field>
              <Button id="signup-submit" type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                Create account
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
