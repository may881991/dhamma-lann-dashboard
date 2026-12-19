"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Database, Download, Landmark, RefreshCw, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, SectionGuard } from "@/components/shared";
import { Field } from "@/components/shared/filters";
import { UserRoleManager } from "@/components/settings/user-role-manager";
import { ROLE_DESCRIPTIONS, useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";
import type { Organization } from "@/types";

type OrgForm = Omit<Organization, "id" | "founded"> & { founded: string };

function SettingsContent() {
  const { data, updateOrganization, refresh } = useStore();
  const { role, can } = useRole();
  const [refreshing, setRefreshing] = useState(false);
  const canEdit = can("settings:manage");

  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<OrgForm>();

  useEffect(() => {
    reset({
      name: data.organization.name,
      nameMy: data.organization.nameMy,
      tagline: data.organization.tagline,
      founded: String(data.organization.founded),
      headquarters: data.organization.headquarters,
      email: data.organization.email,
      description: data.organization.description,
    });
  }, [data.organization, reset]);

  const onSaveOrg = (v: OrgForm) => {
    updateOrganization({
      name: v.name,
      nameMy: v.nameMy,
      tagline: v.tagline,
      founded: Number(v.founded) || data.organization.founded,
      headquarters: v.headquarters,
      email: v.email,
      description: v.description,
    });
    toast.success("Organization settings saved", { description: "Updated in Supabase." });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
    toast.success("Synced with Supabase");
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dhamma-lann-data.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data exported", { description: "Downloaded dhamma-lann-data.json" });
  };

  const counts = [
    { label: "Country groups", value: data.countries.length },
    { label: "Branches", value: data.branches.length },
    { label: "Administrators", value: data.admins.length },
    { label: "Members", value: data.members.length },
    { label: "Events", value: data.events.length },
    { label: "Event registrations", value: data.registrations.length },
    { label: "Dhamma classes", value: data.classes.length },
    { label: "Announcements", value: data.announcements.length },
  ];

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage central organization details and review your Supabase database status."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Landmark className="h-4 w-4 text-primary" /> Central Organization Profile
            </CardTitle>
            <CardDescription>Displayed across the dashboard and organization hierarchy.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSaveOrg)} className="grid gap-4 sm:grid-cols-2">
              <Field label="Organization name" htmlFor="org-name" error={errors.name?.message}>
                <Input id="org-name" disabled={!canEdit} {...register("name", { required: "Name is required" })} />
              </Field>
              <Field label="Myanmar name" htmlFor="org-name-my">
                <Input id="org-name-my" disabled={!canEdit} {...register("nameMy")} />
              </Field>
              <Field label="Tagline" htmlFor="org-tagline" className="sm:col-span-2">
                <Input id="org-tagline" disabled={!canEdit} {...register("tagline")} />
              </Field>
              <Field label="Headquarters" htmlFor="org-hq">
                <Input id="org-hq" disabled={!canEdit} {...register("headquarters")} />
              </Field>
              <Field label="Founded year" htmlFor="org-founded" error={errors.founded?.message}>
                <Input
                  id="org-founded"
                  type="number"
                  disabled={!canEdit}
                  {...register("founded", { min: { value: 1950, message: "Invalid year" }, max: { value: 2030, message: "Invalid year" } })}
                />
              </Field>
              <Field label="Public contact email" htmlFor="org-email" error={errors.email?.message} className="sm:col-span-2">
                <Input
                  id="org-email"
                  type="email"
                  disabled={!canEdit}
                  {...register("email", { required: "Email is required", pattern: { value: /\S+@\S+\.\S+/, message: "Invalid email" } })}
                />
              </Field>
              <Field label="Description" htmlFor="org-desc" className="sm:col-span-2">
                <Textarea id="org-desc" rows={3} disabled={!canEdit} {...register("description")} />
              </Field>
              {canEdit && (
                <div className="flex items-center justify-end gap-2 sm:col-span-2">
                  <Button type="button" variant="outline" disabled={!isDirty} onClick={() => reset()}>
                    Discard changes
                  </Button>
                  <Button id="save-org-settings" type="submit" disabled={!isDirty}>
                    <Save className="mr-1.5 h-4 w-4" /> Save organization details
                  </Button>
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Database className="h-4 w-4 text-primary" /> Supabase Database
              </CardTitle>
              <CardDescription>Live record counts from your connected Postgres database.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {counts.map((c) => (
                  <div key={c.label} className="rounded-lg border bg-background/60 px-3 py-2">
                    <p className="text-[11px] text-muted-foreground">{c.label}</p>
                    <p className="font-serif text-lg font-semibold">{c.value}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-2">
                <Button id="sync-supabase" variant="outline" onClick={handleRefresh} disabled={refreshing}>
                  <RefreshCw className={`mr-1.5 h-4 w-4 ${refreshing ? "animate-spin" : ""}`} /> Sync from Supabase
                </Button>
                <Button id="export-data" variant="outline" onClick={handleExport}>
                  <Download className="mr-1.5 h-4 w-4" /> Export data (JSON)
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-primary" /> Account Access
              </CardTitle>
              <CardDescription>Your role is enforced by Supabase Row Level Security.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
                <p className="text-xs text-muted-foreground">Assigned role</p>
                <p className="mt-0.5 font-serif text-lg font-semibold text-primary">{role}</p>
                <p className="mt-1 text-xs text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {role === "Super Admin" && <UserRoleManager />}
      </div>
    </>
  );
}

export default function SettingsPage() {
  return <SectionGuard section="settings"><SettingsContent /></SectionGuard>;
}
