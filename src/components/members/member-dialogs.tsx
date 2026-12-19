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
import { createClient } from "@/lib/supabase/client";
import { TODAY, uid } from "@/lib/utils";
import type { AdminTitle, Member, Role } from "@/types";

type AssignableRole = Exclude<Role, "Public Visitor">;
const ASSIGNABLE_ROLES: AssignableRole[] = [
  "Member",
  "Event Coordinator",
  "Branch Admin",
  "Organization Admin",
  "Super Admin",
];

type MemberForm = Pick<Member, "name" | "gender" | "phone" | "email" | "branchId" | "city" | "status" | "registeredAt"> & {
  accountRole: AssignableRole;
};

export function MemberFormDialog({ member, trigger, onSaved }: { member?: Member; trigger: ReactNode; onSaved?: (m: Member) => void }) {
  const { data, upsert, remove } = useStore();
  const { role: viewerRole, scopeBranchId } = useRole();
  const [open, setOpen] = useState(false);
  const [linkedUserId, setLinkedUserId] = useState<string | null>(null);
  const [initialAccountRole, setInitialAccountRole] = useState<AssignableRole>("Member");
  const branches = scopeBranchId ? data.branches.filter((b) => b.id === scopeBranchId) : data.branches;
  const isSuperAdmin = viewerRole === "Super Admin";
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<MemberForm>();

  useEffect(() => {
    if (!open) return;
    reset(
      member
        ? { ...member, accountRole: "Member" }
        : { name: "", gender: "F", phone: "", email: "", branchId: branches[0]?.id ?? "", city: "", status: "Pending", registeredAt: TODAY, accountRole: "Member" },
    );

    if (!isSuperAdmin || !member) {
      setLinkedUserId(null);
      return;
    }

    const supabase = createClient();
    const query = member.userId
      ? supabase.from("user_roles").select("user_id, role").eq("user_id", member.userId).maybeSingle()
      : supabase.from("user_roles").select("user_id, role").eq("email", member.email).maybeSingle();

    void query.then(({ data: roleRow }) => {
      if (roleRow) {
        const r = roleRow.role as AssignableRole;
        setLinkedUserId(roleRow.user_id);
        setInitialAccountRole(r);
        setValue("accountRole", r);
      } else {
        setLinkedUserId(null);
        setInitialAccountRole("Member");
      }
    });
  }, [open, member, reset, isSuperAdmin, setValue]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = async (v: MemberForm) => {
    const branch = data.branches.find((b) => b.id === v.branchId);
    const { accountRole, ...memberFields } = v;
    const item: Member = {
      ...(member ?? { id: uid("m") }),
      ...memberFields,
      branchId: branch?.id ?? "",
      countryId: branch?.countryId ?? member?.countryId ?? "mm",
      city: v.city || branch?.city || "",
    };
    upsert("members", item);

    if (isSuperAdmin && member && linkedUserId && accountRole !== initialAccountRole) {
      const supabase = createClient();
      const nextBranchId = accountRole === "Branch Admin" ? item.branchId || null : null;
      const { error } = await supabase
        .from("user_roles")
        .update({ role: accountRole, branch_id: nextBranchId })
        .eq("user_id", linkedUserId);

      if (error) {
        toast.error("Member saved, but role update failed", { description: error.message });
      } else {
        // Keep public.admins in sync with the member's role
        const existingAdmin = data.admins.find((a) => a.memberId === item.id);
        if (accountRole === "Member") {
          if (existingAdmin) remove("admins", existingAdmin.id);
        } else {
          const title: AdminTitle =
            accountRole === "Super Admin" || accountRole === "Organization Admin"
              ? "Central Admin"
              : accountRole === "Branch Admin"
                ? "Branch Admin"
                : "Event Coordinator";
          upsert("admins", {
            id: existingAdmin?.id ?? uid("ad"),
            memberId: item.id,
            branchId: title === "Central Admin" ? null : item.branchId || null,
            title,
          });
        }
        toast.success("Member & role updated", { description: `${item.name} · ${accountRole}` });
        setOpen(false);
        onSaved?.(item);
        return;
      }
    }

    toast.success(member ? "Member updated" : "Member added", { description: item.name });
    setOpen(false);
    onSaved?.(item);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{member ? "Edit member" : "Add member"}</DialogTitle>
          <DialogDescription>
            {member ? "Update member profile details and access role." : "Add a new member to your organization."}
          </DialogDescription>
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
              <option value="">Unassigned / Central</option>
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
          {isSuperAdmin && member && (
            <Field label="Account role" htmlFor="m-role">
              <NativeSelect id="m-role" disabled={!linkedUserId} {...register("accountRole")}>
                {ASSIGNABLE_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </NativeSelect>
              {!linkedUserId && (
                <p className="text-[11px] text-muted-foreground">No registered auth account linked yet.</p>
              )}
            </Field>
          )}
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
