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
import { MemberAvatar } from "@/components/shared";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/utils";
import type { AdminTitle, Branch } from "@/types";

type BranchForm = Pick<Branch, "name" | "countryId" | "city" | "address" | "timezone" | "status" | "description"> & { established: string };

const TZ: Record<string, string> = { mm: "Asia/Yangon", th: "Asia/Bangkok", sg: "Asia/Singapore", jp: "Asia/Tokyo" };

export function BranchFormDialog({ branch, trigger }: { branch?: Branch; trigger: ReactNode }) {
  const { data, upsert } = useStore();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<BranchForm>();

  useEffect(() => {
    if (open) {
      reset(branch
        ? { ...branch, established: String(branch.established) }
        : { name: "", countryId: "mm", city: "", address: "", timezone: "Asia/Yangon", status: "Forming", description: "", established: "2026" });
    }
  }, [open, branch, reset]);

  const countryId = watch("countryId");
  useEffect(() => { if (countryId && !branch) setValue("timezone", TZ[countryId] ?? "UTC"); }, [countryId, branch, setValue]);

  const onSubmit = (v: BranchForm) => {
    const item: Branch = {
      ...(branch ?? { id: uid("br"), adminIds: [], coords: { x: 40 + Math.random() * 30, y: 30 + Math.random() * 40 } }),
      ...v,
      established: Number(v.established),
    };
    upsert("branches", item);
    toast.success(branch ? "Branch updated" : "Branch created", { description: item.name });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{branch ? "Edit branch" : "Add demo branch"}</DialogTitle>
          <DialogDescription>Changes are saved to your browser only.</DialogDescription>
        </DialogHeader>
        <form id="branch-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <Field label="Branch name" htmlFor="b-name" error={errors.name?.message} className="sm:col-span-2">
            <Input id="b-name" {...register("name", { required: "Branch name is required", minLength: { value: 3, message: "Too short" } })} placeholder="e.g. Taunggyi Branch" />
          </Field>
          <Field label="Country group" htmlFor="b-country">
            <NativeSelect id="b-country" {...register("countryId")}>
              {data.countries.map((c) => <option key={c.id} value={c.id}>{c.flag} {c.name}</option>)}
            </NativeSelect>
          </Field>
          <Field label="City" htmlFor="b-city" error={errors.city?.message}>
            <Input id="b-city" {...register("city", { required: "City is required" })} />
          </Field>
          <Field label="Address" htmlFor="b-address" className="sm:col-span-2">
            <Input id="b-address" {...register("address")} />
          </Field>
          <Field label="Time zone" htmlFor="b-tz"><Input id="b-tz" {...register("timezone")} /></Field>
          <Field label="Established" htmlFor="b-est" error={errors.established?.message}>
            <Input id="b-est" type="number" {...register("established", { min: { value: 1990, message: "Invalid year" }, max: { value: 2027, message: "Invalid year" } })} />
          </Field>
          <Field label="Status" htmlFor="b-status">
            <NativeSelect id="b-status" {...register("status")}>
              <option>Active</option><option>Forming</option><option>Inactive</option>
            </NativeSelect>
          </Field>
          <Field label="Description" htmlFor="b-desc" className="sm:col-span-2">
            <Textarea id="b-desc" rows={3} {...register("description")} />
          </Field>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="submit" form="branch-form">{branch ? "Save changes" : "Create branch"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AssignAdminDialog({ branch, trigger }: { branch: Branch; trigger: ReactNode }) {
  const { data, upsert } = useStore();
  const [open, setOpen] = useState(false);
  const [memberId, setMemberId] = useState("");
  const [title, setTitle] = useState<AdminTitle>("Branch Admin");
  const candidates = data.members.filter((m) => m.branchId === branch.id && m.status !== "Pending" && !data.admins.some((a) => a.memberId === m.id));

  const assign = () => {
    if (!memberId) { toast.error("Please choose a member"); return; }
    const id = uid("ad");
    upsert("admins", { id, memberId, branchId: branch.id, title });
    upsert("branches", { ...branch, adminIds: [...branch.adminIds, id] });
    toast.success("Administrator assigned", { description: `${data.members.find((m) => m.id === memberId)?.name} · ${title}` });
    setOpen(false);
    setMemberId("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Assign administrator</DialogTitle>
          <DialogDescription>Choose a member of {branch.name} to help manage the branch.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Field label="Role" htmlFor="assign-title">
            <NativeSelect id="assign-title" value={title} onChange={(e) => setTitle(e.target.value as AdminTitle)}>
              <option>Branch Admin</option><option>Assistant Admin</option><option>Event Coordinator</option>
            </NativeSelect>
          </Field>
          <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border p-1" role="radiogroup" aria-label="Member">
            {candidates.length === 0 && <p className="p-4 text-center text-sm text-muted-foreground">No eligible members in this branch.</p>}
            {candidates.map((m) => (
              <button key={m.id} type="button" role="radio" aria-checked={memberId === m.id} onClick={() => setMemberId(m.id)}
                className={`flex w-full items-center gap-3 rounded-md p-2 text-left text-sm ${memberId === m.id ? "bg-primary/10 ring-1 ring-primary" : "hover:bg-secondary"}`}>
                <MemberAvatar name={m.name} className="h-7 w-7" /> {m.name}
                <span className="ml-auto text-xs text-muted-foreground">{m.status}</span>
              </button>
            ))}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={assign}>Assign</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
