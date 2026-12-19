"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { CheckCircle2, Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/shared";
import { Field } from "@/components/shared/filters";
import { NativeSelect } from "@/components/shared/native-select";
import { createClient } from "@/lib/supabase/client";

interface CountryOption {
  id: string;
  name: string;
  flag: string;
}

interface BranchOption {
  id: string;
  name: string;
  country_id: string;
  city: string;
}

interface RegisterMemberForm {
  fullName: string;
  email: string;
  phone: string;
  gender: "F" | "M";
  countryId: string;
  city: string;
  branchId: string;
  password: string;
  confirmPassword: string;
}

export default function SignupPage() {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);
  const [countries, setCountries] = useState<CountryOption[]>([
    { id: "mm", name: "Myanmar", flag: "🇲🇲" },
    { id: "th", name: "Thailand", flag: "🇹🇭" },
    { id: "sg", name: "Singapore", flag: "🇸🇬" },
    { id: "jp", name: "Japan", flag: "🇯🇵" },
  ]);
  const [branches, setBranches] = useState<BranchOption[]>([]);

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<RegisterMemberForm>({
    defaultValues: {
      gender: "F",
      countryId: "mm",
      branchId: "",
    },
  });

  const selectedCountry = watch("countryId");
  const countryBranches = branches.filter((b) => !selectedCountry || b.country_id === selectedCountry);

  useEffect(() => {
    const supabase = createClient();
    void Promise.all([
      supabase.from("countries").select("id, name, flag").order("name"),
      supabase.from("branches").select("id, name, country_id, city").order("name"),
    ]).then(([cRes, bRes]) => {
      if (cRes.data && cRes.data.length > 0) setCountries(cRes.data);
      if (bRes.data) setBranches(bRes.data);
    });
  }, []);

  useEffect(() => {
    setValue("branchId", "");
  }, [selectedCountry, setValue]);

  const onSubmit = async (values: RegisterMemberForm) => {
    setErrorMsg(null);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: values.email.trim(),
      password: values.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
        data: {
          full_name: values.fullName.trim(),
          phone: values.phone.trim(),
          gender: values.gender,
          country_id: values.countryId || "mm",
          city: values.city.trim(),
          branch_id: values.branchId || null,
        },
      },
    });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    if (data.session) {
      toast.success("Member registration submitted", {
        description: "Your Member account and profile have been created.",
      });
      router.push("/dashboard/me");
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
      <Card className="w-full max-w-lg shadow-sm">
        <CardHeader className="text-center">
          <CardTitle className="font-serif text-2xl">Register as a Member</CardTitle>
          <CardDescription>
            Create your Dhamma Lann member account. New registrations start with the Member role and Pending membership status.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {confirmationEmail ? (
            <div className="space-y-4 py-4 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <div>
                <p className="font-medium">Check your email to confirm registration</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  We sent a confirmation link to <span className="font-medium text-foreground">{confirmationEmail}</span>. Your Member role and membership record have been created.
                </p>
              </div>
              <Button asChild variant="outline" className="w-full">
                <Link href="/login">Back to sign in</Link>
              </Button>
            </div>
          ) : (
            <form id="signup-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
              {errorMsg && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive sm:col-span-2" role="alert">
                  {errorMsg}
                </div>
              )}
              <Field label="Full name" htmlFor="signup-name" error={errors.fullName?.message} className="sm:col-span-2">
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
              <Field label="Phone number" htmlFor="signup-phone" error={errors.phone?.message}>
                <Input
                  id="signup-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="e.g. +95 9 123 4567"
                  {...register("phone", { required: "Phone number is required" })}
                />
              </Field>
              <Field label="Gender" htmlFor="signup-gender">
                <NativeSelect id="signup-gender" {...register("gender")}>
                  <option value="F">Female</option>
                  <option value="M">Male</option>
                </NativeSelect>
              </Field>
              <Field label="Country" htmlFor="signup-country">
                <NativeSelect id="signup-country" {...register("countryId")}>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>{c.flag} {c.name}</option>
                  ))}
                </NativeSelect>
              </Field>
              <Field label="City" htmlFor="signup-city" error={errors.city?.message}>
                <Input
                  id="signup-city"
                  placeholder="e.g. Yangon"
                  {...register("city", { required: "City is required" })}
                />
              </Field>
              <Field label="Branch" htmlFor="signup-branch">
                <NativeSelect id="signup-branch" {...register("branchId")}>
                  <option value="">{countryBranches.length ? "Select a branch (optional)" : "Assign later"}</option>
                  {countryBranches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name} ({b.city})</option>
                  ))}
                </NativeSelect>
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
              <Button id="signup-submit" type="submit" className="w-full sm:col-span-2" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                Register as a member
              </Button>
            </form>
          )}
        </CardContent>
        <CardFooter className="justify-center border-t pt-4 text-sm text-muted-foreground">
          Already a member?{" "}
          <Link href="/login" className="ml-1 font-medium text-primary hover:underline">
            Sign in
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
