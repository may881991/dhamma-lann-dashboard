"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/shared/filters";
import { NativeSelect } from "@/components/shared/native-select";
import { useLookups } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";
import { TODAY, uid } from "@/lib/utils";
import type { Announcement, AnnouncementScope } from "@/types";

interface AnnouncementForm {
  title: string;
  body: string;
  scope: AnnouncementScope;
  targetId: string;
  publishedAt: string;
  status: Announcement["status"];
}

export function AnnouncementFormDialog({ announcement, trigger }: { announcement?: Announcement; trigger: ReactNode }) {
  const { data, upsert } = useStore();
  const { scopeBranchId, currentMemberId } = useRole();
  const { memberById } = useLookups();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<AnnouncementForm>();

  const scope = watch("scope");
  const isBranchScoped = !!scopeBranchId;

  useEffect(() => {
    if (!open) return;
    reset(
      announcement
        ? {
            title: announcement.title,
            body: announcement.body,
            scope: announcement.scope,
            targetId: announcement.targetId ?? "",
            publishedAt: announcement.publishedAt,
            status: announcement.status,
          }
        : {
            title: "",
            body: "",
            scope: isBranchScoped ? "Branch" : "Organization",
            targetId: scopeBranchId ?? "",
            publishedAt: TODAY,
            status: "Published",
          },
    );
  }, [open, announcement, reset, isBranchScoped, scopeBranchId]);

  useEffect(() => {
    if (!open) return;
    if (scope === "Organization") setValue("targetId", "");
    else if (scope === "Country" && !data.countries.some((c) => c.id === watch("targetId"))) {
      setValue("targetId", data.countries[0]?.id ?? "");
    } else if (scope === "Branch" && !data.branches.some((b) => b.id === watch("targetId"))) {
      setValue("targetId", scopeBranchId ?? data.branches[0]?.id ?? "");
    }
  }, [scope, open, data.countries, data.branches, scopeBranchId, setValue, watch]);

  const onSubmit = (v: AnnouncementForm) => {
    const me = memberById.get(currentMemberId);
    const item: Announcement = {
      id: announcement?.id ?? uid("an"),
      title: v.title,
      body: v.body,
      scope: isBranchScoped ? "Branch" : v.scope,
      targetId: isBranchScoped ? scopeBranchId : v.scope === "Organization" ? null : v.targetId || null,
      publishedAt: v.publishedAt || TODAY,
      status: v.status,
      author: announcement?.author ?? (v.scope === "Organization" ? "Central Administration" : me?.name ?? "Administrator"),
    };
    upsert("announcements", item);
    toast.success(announcement ? "Announcement updated" : item.status === "Published" ? "Announcement published" : "Draft saved", {
      description: item.title,
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{announcement ? "Edit announcement" : "Create announcement"}</DialogTitle>
          <DialogDescription>
            {isBranchScoped ? "Publish an announcement to your branch members." : "Choose whether this reaches the entire organization, a country group, or a specific branch."}
          </DialogDescription>
        </DialogHeader>
        <form id="announcement-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" htmlFor="an-title" error={errors.title?.message} className="sm:col-span-2">
            <Input id="an-title" {...register("title", { required: "Title is required" })} placeholder="e.g. Monthly Dhamma Gathering Schedule" />
          </Field>
          <Field label="Target scope" htmlFor="an-scope">
            <NativeSelect id="an-scope" {...register("scope")} disabled={isBranchScoped}>
              {!isBranchScoped && <option value="Organization">Organization-wide</option>}
              {!isBranchScoped && <option value="Country">Country / Regional</option>}
              <option value="Branch">Branch-specific</option>
            </NativeSelect>
          </Field>
          {scope === "Country" && !isBranchScoped ? (
            <Field label="Country group" htmlFor="an-target">
              <NativeSelect id="an-target" {...register("targetId")}>
                {data.countries.map((c) => <option key={c.id} value={c.id}>{c.flag} {c.name}</option>)}
              </NativeSelect>
            </Field>
          ) : scope === "Branch" || isBranchScoped ? (
            <Field label="Branch" htmlFor="an-target">
              <NativeSelect id="an-target" {...register("targetId")} disabled={isBranchScoped}>
                {(isBranchScoped ? data.branches.filter((b) => b.id === scopeBranchId) : data.branches).map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </NativeSelect>
            </Field>
          ) : (
            <Field label="Audience" htmlFor="an-all">
              <Input id="an-all" value="All branches & members" disabled />
            </Field>
          )}
          <Field label="Publish date" htmlFor="an-date">
            <Input id="an-date" type="date" {...register("publishedAt")} />
          </Field>
          <Field label="Status" htmlFor="an-status">
            <NativeSelect id="an-status" {...register("status")}>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </NativeSelect>
          </Field>
          <Field label="Message" htmlFor="an-body" error={errors.body?.message} className="sm:col-span-2">
            <Textarea id="an-body" rows={4} {...register("body", { required: "Description is required" })} placeholder="Write the announcement details…" />
          </Field>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="submit" form="announcement-form">{announcement ? "Save changes" : "Save announcement"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
