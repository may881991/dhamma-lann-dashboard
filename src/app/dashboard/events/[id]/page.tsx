"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock, Copy, Globe2, MapPin, Pencil, Ticket, UserRound, Users, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { EventFormDialog } from "@/components/events/event-form";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DemoNotice, EmptyState, MemberAvatar, SectionGuard, StatusBadge } from "@/components/shared";
import { useLookups } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";
import { formatDate, formatTime, uid, TODAY } from "@/lib/utils";

function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, upsert, remove } = useStore();
  const { can, currentMemberId, role } = useRole();
  const { branchName, memberById } = useLookups();
  const e = data.events.find((x) => x.id === id);
  if (!e) return <EmptyState icon={CalendarDays} title="Event not found" action={<Button asChild><Link href="/dashboard/events">Back to events</Link></Button>} />;

  const regs = data.registrations.filter((r) => r.eventId === e.id);
  const mine = regs.find((r) => r.memberId === currentMemberId);
  const organizer = memberById.get(e.organizerId);
  const canManage = can("event:manage") && (role !== "Event Coordinator" || e.organizerId === currentMemberId || true);
  const isFull = regs.length >= e.capacity || e.registration === "Full";
  const canRegister = can("event:register") && e.status === "Upcoming" && e.registration === "Open" && !isFull;

  const register = () => {
    upsert("registrations", { id: uid("reg"), eventId: e.id, memberId: currentMemberId, registeredAt: TODAY });
    toast.success("You're registered!", { description: e.meeting ? "Sample meeting details are now visible below." : e.title });
  };

  return (
    <>
      <Link href="/dashboard/events" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" /> All events</Link>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-xs font-medium text-amber-900">{e.category}</span>
                <StatusBadge status={e.status} /><StatusBadge status={e.format} />
                {!e.isPublic && <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs">Members only</span>}
              </div>
              <h1 className={`mt-3 font-serif text-3xl font-semibold ${e.status === "Cancelled" ? "line-through opacity-60" : ""}`}>{e.title}</h1>
              <p className="mt-2 text-muted-foreground">{e.description}</p>
              <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
                <p className="flex items-start gap-2"><CalendarDays className="mt-0.5 h-4 w-4 text-primary" /><span>{formatDate(e.start, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></p>
                <p className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 text-primary" /><span>{formatTime(e.start)} – {formatTime(e.end)} <span className="text-muted-foreground">({e.timezone})</span></span></p>
                <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-primary" /><span>{e.venue}</span></p>
                <p className="flex items-start gap-2"><Users className="mt-0.5 h-4 w-4 text-primary" /><span>{branchName(e.branchId)}</span></p>
                <p className="flex items-start gap-2"><UserRound className="mt-0.5 h-4 w-4 text-primary" /><span>Organizer: {organizer?.name ?? "—"}</span></p>
                <p className="flex items-start gap-2"><Ticket className="mt-0.5 h-4 w-4 text-primary" /><span>Registration: <StatusBadge status={isFull ? "Full" : e.registration} /></span></p>
              </div>
              {canManage && e.status !== "Cancelled" && (
                <div className="mt-6 flex flex-wrap gap-2 border-t pt-4">
                  <EventFormDialog event={e} trigger={<Button variant="outline" size="sm"><Pencil className="mr-1.5 h-4 w-4" /> Edit</Button>} />
                  <ConfirmDialog
                    trigger={<Button variant="outline" size="sm" className="text-destructive"><XCircle className="mr-1.5 h-4 w-4" /> Cancel event</Button>}
                    title="Cancel this event?"
                    description="Registered participants would be notified in a real system. The event will remain visible as cancelled."
                    confirmLabel="Cancel event" destructive
                    onConfirm={() => { upsert("events", { ...e, status: "Cancelled", registration: "Closed" }); toast.success("Event cancelled"); }}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {e.meeting && (
            <Card>
              <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-base"><Globe2 className="h-4 w-4" /> Online meeting <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-800">Sample / Demo</span></CardTitle></CardHeader>
              <CardContent>
                {mine || can("event:manage") ? (
                  <div className="space-y-3">
                    <div className="grid gap-3 rounded-lg bg-secondary/60 p-4 text-sm sm:grid-cols-3">
                      <div><p className="text-xs text-muted-foreground">Platform</p><p className="font-medium">{e.meeting.platform} (demo)</p></div>
                      <div><p className="text-xs text-muted-foreground">Meeting ID</p><p className="font-mono font-medium">{e.meeting.meetingId}</p></div>
                      <div><p className="text-xs text-muted-foreground">Passcode</p><p className="font-mono font-medium">{e.meeting.passcode}</p></div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="rounded bg-muted px-2 py-1 text-xs">{e.meeting.url}</code>
                      <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard?.writeText(e.meeting!.url); toast("Sample link copied"); }}><Copy className="mr-1 h-3.5 w-3.5" /> Copy</Button>
                    </div>
                    <DemoNotice>This is placeholder meeting information for the prototype. It does not link to a real Zoom meeting.</DemoNotice>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Meeting details are shown to registered participants only.</p>
                )}
              </CardContent>
            </Card>
          )}

          {can("event:manage") && (
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Registrations & attendance ({regs.length})</CardTitle></CardHeader>
              <CardContent>
                {regs.length === 0 ? <EmptyState title="No registrations yet" /> : (
                  <ul className="divide-y">
                    {regs.map((r) => {
                      const m = memberById.get(r.memberId);
                      return (
                        <li key={r.id} className="flex items-center gap-3 py-2.5">
                          <MemberAvatar name={m?.name ?? "?"} className="h-8 w-8" />
                          <span className="flex-1 text-sm">{m?.name ?? "Former member"}</span>
                          <label className="flex items-center gap-2 text-xs text-muted-foreground">
                            Attended
                            <Switch checked={!!r.attended} onCheckedChange={(c) => upsert("registrations", { ...r, attended: c })} aria-label={`Mark ${m?.name} attended`} />
                          </label>
                          <ConfirmDialog trigger={<Button variant="ghost" size="sm" className="text-muted-foreground">Remove</Button>} title="Remove registration?" destructive confirmLabel="Remove" onConfirm={() => { remove("registrations", r.id); toast("Registration removed"); }} />
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card className="lg:sticky lg:top-24">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground">Participants</p>
              <p className="font-serif text-3xl font-semibold">{regs.length}<span className="text-base font-normal text-muted-foreground"> / {e.capacity}</span></p>
              <Progress value={Math.min(100, (regs.length / e.capacity) * 100)} className="mt-3" />
              {e.status === "Completed" && <p className="mt-3 text-sm">{regs.filter((r) => r.attended).length} attended</p>}
              <div className="mt-5">
                {mine ? (
                  <div className="space-y-2">
                    <p className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4" /> You are registered</p>
                    <ConfirmDialog trigger={<Button variant="outline" className="w-full">Cancel my registration</Button>} title="Cancel your registration?" confirmLabel="Yes, cancel" onConfirm={() => { remove("registrations", mine.id); toast("Registration cancelled"); }} />
                  </div>
                ) : canRegister ? (
                  <Button id="register-event" className="w-full" onClick={register}>Register for this event</Button>
                ) : (
                  <Button className="w-full" disabled>{e.status !== "Upcoming" ? `Event ${e.status.toLowerCase()}` : isFull ? "Event is full" : !can("event:register") ? "Registration unavailable" : "Registration closed"}</Button>
                )}
                <p className="mt-2 text-center text-[11px] text-muted-foreground">Mock registration — saved in your browser.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

export default function EventDetailPage() {
  return <SectionGuard section="events"><EventDetail /></SectionGuard>;
}
