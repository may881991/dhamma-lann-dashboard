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
import { useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/utils";
import type { ClassSession, DhammaClass } from "@/types";

interface ClassForm {
  name: string;
  instructor: string;
  description: string;
  branchId: string;
  format: DhammaClass["format"];
  startDate: string;
  sessionCount: string;
  capacity: string;
  status: DhammaClass["status"];
}

function buildSessions(prefix: string, startDate: string, count: number): ClassSession[] {
  const base = new Date(`${startDate}T00:00:00`);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(base);
    d.setDate(d.getDate() + i * 7);
    return {
      id: `${prefix}-s${i + 1}`,
      number: i + 1,
      title: `Session ${i + 1}`,
      date: d.toISOString().slice(0, 10),
    };
  });
}

export function ClassFormDialog({ dhammaClass, trigger }: { dhammaClass?: DhammaClass; trigger: ReactNode }) {
  const { data, upsert } = useStore();
  const { scopeBranchId, role } = useRole();
  const [open, setOpen] = useState(false);
  const branches = scopeBranchId ? data.branches.filter((b) => b.id === scopeBranchId) : data.branches;
  const canCentral = role === "Super Admin" || role === "Organization Admin";
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ClassForm>();

  useEffect(() => {
    if (!open) return;
    reset(
      dhammaClass
        ? {
            name: dhammaClass.name,
            instructor: dhammaClass.instructor,
            description: dhammaClass.description,
            branchId: dhammaClass.branchId ?? "central",
            format: dhammaClass.format,
            startDate: dhammaClass.startDate,
            sessionCount: String(dhammaClass.sessions.length),
            capacity: String(dhammaClass.capacity),
            status: dhammaClass.status,
          }
        : {
            name: "",
            instructor: "",
            description: "",
            branchId: scopeBranchId ?? (canCentral ? "central" : branches[0]?.id ?? "central"),
            format: "Online",
            startDate: "2027-01-12",
            sessionCount: "6",
            capacity: "40",
            status: "Enrolling",
          },
    );
  }, [open, dhammaClass, reset, scopeBranchId, canCentral]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = (v: ClassForm) => {
    const id = dhammaClass?.id ?? uid("cl");
    const count = Math.max(1, Math.min(24, Number(v.sessionCount) || 4));
    const sessions =
      dhammaClass && dhammaClass.sessions.length === count && dhammaClass.startDate === v.startDate
        ? dhammaClass.sessions
        : buildSessions(id, v.startDate, count);
    const item: DhammaClass = {
      id,
      name: v.name,
      instructor: v.instructor,
      description: v.description,
      branchId: v.branchId === "central" ? null : v.branchId,
      format: v.format,
      startDate: v.startDate,
      sessions,
      materials: dhammaClass?.materials ?? [
        { id: `${id}-mat1`, title: "Course syllabus (sample)", type: "PDF", size: "520 KB" },
        { id: `${id}-mat2`, title: "Introductory talk (sample)", type: "Audio", size: "28 MB" },
      ],
      enrolledIds: dhammaClass?.enrolledIds ?? [],
      capacity: Math.max(1, Number(v.capacity) || 30),
      status: v.status,
    };
    upsert("classes", item);
    toast.success(dhammaClass ? "Class updated" : "Dhamma class created", { description: item.name });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{dhammaClass ? "Edit Dhamma class" : "Create demo Dhamma class"}</DialogTitle>
          <DialogDescription>Weekly sessions and sample learning materials are generated automatically.</DialogDescription>
        </DialogHeader>
        <form id="class-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <Field label="Class name" htmlFor="cl-name" error={errors.name?.message} className="sm:col-span-2">
            <Input id="cl-name" {...register("name", { required: "Class name is required" })} placeholder="e.g. Satipatthana Study Group" />
          </Field>
          <Field label="Instructor" htmlFor="cl-inst" error={errors.instructor?.message}>
            <Input id="cl-inst" {...register("instructor", { required: "Instructor is required" })} placeholder="e.g. Sayar Gyi" />
          </Field>
          <Field label="Branch" htmlFor="cl-branch">
            <NativeSelect id="cl-branch" {...register("branchId")}>
              {canCentral && <option value="central">Central Organization</option>}
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </NativeSelect>
          </Field>
          <Field label="Format" htmlFor="cl-format">
            <NativeSelect id="cl-format" {...register("format")}>
              <option>Online</option>
              <option>In-person</option>
            </NativeSelect>
          </Field>
          <Field label="Status" htmlFor="cl-status">
            <NativeSelect id="cl-status" {...register("status")}>
              <option>Enrolling</option>
              <option>In Progress</option>
              <option>Completed</option>
            </NativeSelect>
          </Field>
          <Field label="Start date" htmlFor="cl-start" error={errors.startDate?.message}>
            <Input id="cl-start" type="date" {...register("startDate", { required: "Start date is required" })} />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Sessions" htmlFor="cl-sessions" error={errors.sessionCount?.message}>
              <Input id="cl-sessions" type="number" {...register("sessionCount", { min: { value: 1, message: "Min 1" }, max: { value: 24, message: "Max 24" } })} />
            </Field>
            <Field label="Capacity" htmlFor="cl-cap" error={errors.capacity?.message}>
              <Input id="cl-cap" type="number" {...register("capacity", { min: { value: 1, message: "Min 1" } })} />
            </Field>
          </div>
          <Field label="Description" htmlFor="cl-desc" className="sm:col-span-2">
            <Textarea id="cl-desc" rows={3} {...register("description")} placeholder="What students will learn…" />
          </Field>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="submit" form="class-form">{dhammaClass ? "Save changes" : "Create class"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
