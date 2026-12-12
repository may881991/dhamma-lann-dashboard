"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ArrowRightLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/shared/filters";
import { NativeSelect } from "@/components/shared/native-select";
import { MemberAvatar } from "@/components/shared";
import { useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";
import { TODAY, uid } from "@/lib/utils";
import type { Member } from "@/types";

type MemberForm = Pick<Member, "name" | "gender" | "phone" | "email" | "branchId" | "city" | "status" | "registeredAt">;

export function MemberFormDialog({ member, trigger, onSaved }: { member?: Member; trigger: ReactNode; onSaved?: (m: Member) => void }) {
  const { data, upsert } = useStore();
  const { scopeBranchId } = useRole();
  const [open, setOpen] = useState(false);
  const branches = scopeBranchId ? data.branches.filter((b) => b.id === scopeBranchId) : data.branches;
  const { register, handleSubmit, reset, formState: { errors } } = useForm<MemberForm>();

  useEffect(() => {
    if (open) reset(member ?? { name: "", gender: "F", phone: "", email: "", branchId: branches[0]?.id, city: "", status: "Pending", registeredAt: TODAY });
  }, [open, member, reset]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = (v: MemberForm) => {
    const branch = data.branches.find((b) => b.id === v.branchId)!;
    const item: Member = { ...(member ?? { id: uid("m") }), ...v, countryId: branch.countryId, city: v.city || branch.city };
    upsert("members", item);
    toast.success(member ? "Member updated" : "Member added", { description: item.name });
    setOpen(false);
    onSaved?.(item);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{member ? "Edit member" : "Add demo member"}</DialogTitle>
          <DialogDescription>Use fictional details only. Profile photos are represented by initials in this prototype.</DialogDescription>
        </DialogHeader>
        <form id="member-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="m-name" error={errors.name?.message} className="sm:col-span-2">
            <Input id="m-name" {...register("name", { required: "Full name is required" })} />
          </Field>
          <Field label="Email" htmlFor="m-email" error={errors.email?.message}>
            <Input id="m-email" type="email" {...register("email", { required: "Email is required", pattern: { value: /\S+@\S+\.\S+/, message: "Invalid email" } })} />
          </Field>
          <Field label="Phone" htmlFor="m-phone" error={errors.phone?.message}>
            <Input id="m-phone" {...register("phone", { required: "Phone is required" })} />
          </Field>
          <Field label="Branch" htmlFor="m-branch">
            <NativeSelect id="m-branch" {...register("branchId")}>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </NativeSelect>
          </Field>
          <Field label="City" htmlFor="m-city"><Input id="m-city" {...register("city")} placeholder="Defaults to branch city" /></Field>
          <Field label="Gender" htmlFor="m-gender">
            <NativeSelect id="m-gender" {...register("gender")}><option value="F">Female</option><option value="M">Male</option></NativeSelect>
          </Field>
          <Field label="Membership status" htmlFor="m-status">
            <NativeSelect id="m-status" {...register("status")}><option>Pending</option><option>Approved</option><option>Active</option><option>Inactive</option></NativeSelect>
          </Field>
          <Field label="Registration date" htmlFor="m-date"><Input id="m-date" type="date" {...register("registeredAt")} /></Field>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="submit" form="member-form">{member ? "Save changes" : "Add member"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function TransferDialog({ member, trigger }: { member: Member; trigger?: ReactNode }) {
  const { data, upsert } = useStore();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState("");
  const options = data.branches.filter((b) => b.id !== member.branchId);
  const current = data.branches.find((b) => b.id === member.branchId);

  const transfer = () => {
    const b = data.branches.find((x) => x.id === target);
    if (!b) { toast.error("Choose a destination branch"); return; }
    upsert("members", { ...member, branchId: b.id, countryId: b.countryId, city: b.city });
    toast.success("Member transferred", { description: `${member.name} → ${b.name}` });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); setTarget(""); }}>
      <DialogTrigger asChild>{trigger ?? <Button variant="outline" size="sm"><ArrowRightLeft className="mr-1.5 h-4 w-4" /> Transfer</Button>}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Transfer member</DialogTitle>
          <DialogDescription>Move this member to another branch. Their country and city will follow the new branch.</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-3 rounded-lg bg-secondary/60 p-3">
          <MemberAvatar name={member.name} />
          <div><p className="font-medium">{member.name}</p><p className="text-xs text-muted-foreground">Currently: {current?.name}</p></div>
        </div>
        <Field label="Destination branch" htmlFor="transfer-target">
          <NativeSelect id="transfer-target" value={target} onChange={(e) => setTarget(e.target.value)}>
            <option value="">Select a branch…</option>
            {options.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.city})</option>)}
          </NativeSelect>
        </Field>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={transfer} disabled={!target}>Transfer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
