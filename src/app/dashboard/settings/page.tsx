"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Database, Download, Landmark, RotateCcw, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DemoNotice, PageHeader, SectionGuard } from "@/components/shared";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Field } from "@/components/shared/filters";
import { ROLES, ROLE_DESCRIPTIONS, homeFor, useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";
import type { Organization, Role } from "@/types";

type OrgForm = Omit<Organization, "id" | "founded"> & { founded: string };

function SettingsContent() {
  const { data, updateOrganization, reset: resetDemoData } = useStore();
  const { role, setRole, can } = useRole();
  const router = useRouter();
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
    toast.success("Organization settings saved", { description: "Stored locally in your browser." });
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dhamma-lann-demo-data.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Demo data exported", { description: "Downloaded dhamma-lann-demo-data.json" });
  };

  const handleReset = () => {
    resetDemoData();
    toast.success("Demo data reset", { description: "All branches, members, events, classes and announcements restored to defaults." });
  };

  const switchRole = (next: Role) => {
    setRole(next);
    toast.success(`Now previewing as ${next}`, { description: "Frontend-only demo role switch." });
    router.push(homeFor(next));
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
        description="Manage central organization details, preview demo roles, and reset or export local demo data."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Landmark className="h-4 w-4 text-primary" /> Central Organization Profile
            </CardTitle>
            <CardDescription>Displayed across the dashboard, organization tree, and public website.</CardDescription>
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

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Database className="h-4 w-4 text-primary" /> Demo Data Storage
            </CardTitle>
            <CardDescription>Changes persist in browser localStorage only. No backend is connected.</CardDescription>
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
            <DemoNotice>
              All records are fictional demo data. Resetting clears your local changes and restores the original seed dataset.
            </DemoNotice>
            <div className="flex flex-col gap-2">
              <Button id="export-demo-data" variant="outline" onClick={handleExport}>
                <Download className="mr-1.5 h-4 w-4" /> Export demo data (JSON)
              </Button>
              <ConfirmDialog
                trigger={
                  <Button id="reset-demo-data" variant="destructive">
                    <RotateCcw className="mr-1.5 h-4 w-4" /> Reset all demo data
                  </Button>
                }
                title="Reset all demo data?"
                description="Any branches, members, events, classes, announcements, or organization edits you made will be cleared and restored to the default seed data."
                confirmLabel="Reset demo data"
                destructive
                onConfirm={handleReset}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-primary" /> Demo Role Preview
            </CardTitle>
            <CardDescription>
              Switch perspectives to preview navigation and permissions. This is frontend-only simulation, not real authentication or security enforcement.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ROLES.map((r) => {
              const active = role === r;
              return (
                <div
                  key={r}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition ${active ? "border-primary bg-primary/5 ring-1 ring-primary" : "bg-background/60"}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">{r}</p>
                      {active && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground">Current</span>}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{ROLE_DESCRIPTIONS[r]}</p>
                  </div>
                  <Button
                    variant={active ? "secondary" : "outline"}
                    size="sm"
                    className="mt-4 w-full"
                    disabled={active}
                    onClick={() => switchRole(r)}
                  >
                    {active ? "Active role" : `Preview as ${r}`}
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export default function SettingsPage() {
  return <SectionGuard section="settings"><SettingsContent /></SectionGuard>;
}
