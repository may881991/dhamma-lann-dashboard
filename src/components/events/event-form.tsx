"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/shared/filters";
import { NativeSelect } from "@/components/shared/native-select";
import { DemoNotice } from "@/components/shared";
import { useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/utils";
import type { DhammaEvent, EventCategory } from "@/types";

export const CATEGORIES: EventCategory[] = ["မနက်ခင်းတရား", "ဆရာကြီးတရားပွဲ", "ဓမ္မသင်တန်းများ", "Community Events"];
export const CATEGORY_COLORS: Record<EventCategory, string> = {
  "မနက်ခင်းတရား": "#2F5D46",
  "ဆရာကြီးတရားပွဲ": "#A9874A",
  "ဓမ္မသင်တန်းများ": "#4E7F68",
  "Community Events": "#8C6B9E",
};

interface EventForm {
  title: string; description: string; category: EventCategory; date: string; startTime: string; endTime: string;
  timezone: string; branchId: string; venue: string; format: DhammaEvent["format"]; capacity: string;
  registration: DhammaEvent["registration"]; isPublic: boolean;
}

function demoZoom() {
  const n = () => Math.floor(1000 + Math.random() * 8999);
  const id = `8${Math.floor(10 + Math.random() * 89)} ${n()} ${n()}`;
  return { platform: "Zoom" as const, meetingId: id, passcode: "DEMO123", url: `https://zoom.example/j/${id.replace(/\s/g, "")}` };
}

export function EventFormDialog({ event, trigger, defaultOpen, onOpenChange }: { event?: DhammaEvent; trigger?: ReactNode; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void }) {
  const { data, upsert } = useStore();
  const { scopeBranchId, currentMemberId, role } = useRole();
  const [open, setOpenState] = useState(!!defaultOpen);
  const setOpen = (o: boolean) => { setOpenState(o); onOpenChange?.(o); };
  const branches = scopeBranchId ? data.branches.filter((b) => b.id === scopeBranchId) : data.branches;
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<EventForm>();
  const format = watch("format");

  useEffect(() => { if (defaultOpen) setOpenState(true); }, [defaultOpen]);
  useEffect(() => {
    if (!open) return;
    reset(event ? {
      ...event, date: event.start.slice(0, 10), startTime: event.start.slice(11, 16), endTime: event.end.slice(11, 16),
      branchId: event.branchId ?? "central", capacity: String(event.capacity),
    } : {
      title: "", description: "", category: "Community Events", date: "2026-12-21", startTime: "09:00", endTime: "11:00",
      timezone: "Asia/Yangon", branchId: scopeBranchId ?? "central", venue: "", format: "Hybrid", capacity: "100", registration: "Open", isPublic: true,
    });
  }, [open, event, reset, scopeBranchId]);

  const onSubmit = (v: EventForm) => {
    if (v.endTime <= v.startTime) { toast.error("End time must be after start time"); return; }
    const needsMeeting = v.format !== "In-person";
    const item: DhammaEvent = {
      ...(event ?? { id: uid("ev"), organizerId: currentMemberId, status: "Upcoming" as const }),
      title: v.title, description: v.description, category: v.category, timezone: v.timezone, venue: v.venue || (v.format === "Online" ? "Online" : "TBA"),
      format: v.format, registration: v.registration, isPublic: v.isPublic, capacity: Number(v.capacity),
      branchId: v.branchId === "central" ? null : v.branchId,
      start: `${v.date}T${v.startTime}:00`, end: `${v.date}T${v.endTime}:00`,
      meeting: needsMeeting ? event?.meeting ?? demoZoom() : undefined,
    };
    upsert("events", item);
    toast.success(event ? "Event updated" : "Event created", { description: needsMeeting ? "A sample Zoom meeting was generated (demo only)." : item.title });
    setOpen(false);
  };

  const canCentral = role === "Super Admin" || role === "Organization Admin" || role === "Event Coordinator";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{event ? "Edit event" : "Create demo event"}</DialogTitle>
          <DialogDescription>Online and hybrid events receive a sample Zoom meeting — no real Zoom API is called.</DialogDescription>
        </DialogHeader>
        <form id="event-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <Field label="Event title" htmlFor="ev-title" error={errors.title?.message} className="sm:col-span-2">
            <Input id="ev-title" {...register("title", { required: "Title is required" })} />
          </Field>
          <Field label="Description" htmlFor="ev-desc" className="sm:col-span-2"><Textarea id="ev-desc" rows={2} {...register("description")} /></Field>
          <Field label="Category" htmlFor="ev-cat">
            <NativeSelect id="ev-cat" {...register("category")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</NativeSelect>
          </Field>
          <Field label="Branch" htmlFor="ev-branch">
            <NativeSelect id="ev-branch" {...register("branchId")}>
              {canCentral && <option value="central">Central Organization (all branches)</option>}
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </NativeSelect>
          </Field>
          <Field label="Date" htmlFor="ev-date" error={errors.date?.message}><Input id="ev-date" type="date" {...register("date", { required: "Date is required" })} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Start" htmlFor="ev-start"><Input id="ev-start" type="time" {...register("startTime", { required: true })} /></Field>
            <Field label="End" htmlFor="ev-end"><Input id="ev-end" type="time" {...register("endTime", { required: true })} /></Field>
          </div>
          <Field label="Time zone" htmlFor="ev-tz">
            <NativeSelect id="ev-tz" {...register("timezone")}>{["Asia/Yangon", "Asia/Bangkok", "Asia/Singapore", "Asia/Tokyo"].map((t) => <option key={t}>{t}</option>)}</NativeSelect>
          </Field>
          <Field label="Format" htmlFor="ev-format">
            <NativeSelect id="ev-format" {...register("format")}><option>Online</option><option>In-person</option><option>Hybrid</option></NativeSelect>
          </Field>
          <Field label="Venue" htmlFor="ev-venue" className="sm:col-span-2"><Input id="ev-venue" {...register("venue")} placeholder={format === "Online" ? "Online" : "Hall name, address"} /></Field>
          <Field label="Capacity" htmlFor="ev-cap" error={errors.capacity?.message}><Input id="ev-cap" type="number" {...register("capacity", { min: { value: 1, message: "Must be at least 1" } })} /></Field>
          <Field label="Registration" htmlFor="ev-reg">
            <NativeSelect id="ev-reg" {...register("registration")}><option>Open</option><option>Closed</option><option>Full</option></NativeSelect>
          </Field>
          <div className="flex items-center gap-3 sm:col-span-2">
            <Switch id="ev-public" checked={watch("isPublic")} onCheckedChange={(c) => reset({ ...watch(), isPublic: c })} />
            <Label htmlFor="ev-public">Show on public website (meeting links are never shown publicly)</Label>
          </div>
          {format !== "In-person" && <DemoNotice className="sm:col-span-2">A <strong>sample</strong> Zoom meeting ID and passcode will be attached. These are placeholder values for demonstration only.</DemoNotice>}
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="submit" form="event-form">{event ? "Save changes" : "Create event"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
