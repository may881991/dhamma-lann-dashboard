"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, BookOpen, Building2, CalendarDays, Lock, Mail, MapPin, Pencil, Phone, ShieldCheck, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EventRow } from "@/components/events/event-row";
import { MemberFormDialog, TransferDialog } from "@/components/members/member-dialogs";
import { PendingActions } from "@/components/members/member-table";
import { EmptyState, MemberAvatar, SectionGuard, StatusBadge } from "@/components/shared";
import { useLookups } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";
import { formatDate, maskEmail, maskPhone } from "@/lib/utils";

function MemberProfile() {
  const { id } = useParams<{ id: string }>();
  const { data } = useStore();
  const { can, scopeBranchId } = useRole();
  const { branchName, countryById } = useLookups();
  const m = data.members.find((x) => x.id === id);

  if (!m) return <EmptyState icon={UserX} title="Member not found" description="This member may have been removed or rejected." action={<Button asChild><Link href="/dashboard/members">Back to members</Link></Button>} />;
  if (scopeBranchId && m.branchId !== scopeBranchId) return <EmptyState icon={Lock} title="Outside your branch scope" description="Branch Admins can view members of their own branch only." />;

  const country = countryById.get(m.countryId);
  const adminRoles = data.admins.filter((a) => a.memberId === m.id);
  const regs = data.registrations.filter((r) => r.memberId === m.id).map((r) => data.events.find((e) => e.id === r.eventId)).filter(Boolean);
  const classes = data.classes.filter((c) => c.enrolledIds.includes(m.id));
  const showContact = can("member:viewContact");
  const canManage = can("member:manage") || can("member:approve");

  return (
    <>
      <Link href="/dashboard/members" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" /> All members</Link>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:row-span-2">
          <CardContent className="flex flex-col items-center p-6 text-center">
            <MemberAvatar name={m.name} className="h-24 w-24 text-2xl" />
            <h1 className="mt-4 font-serif text-2xl font-semibold">{m.name}</h1>
            <p className="text-sm text-muted-foreground">Member ID · {m.id.toUpperCase()}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <StatusBadge status={m.status} />
              {adminRoles.map((a) => <span key={a.id} className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary"><ShieldCheck className="h-3 w-3" />{a.title}</span>)}
            </div>
            {m.status === "Pending" && can("member:approve") && <div className="mt-4"><PendingActions member={m} /></div>}
            {canManage && (
              <div className="mt-4 flex gap-2">
                <MemberFormDialog member={m} trigger={<Button variant="outline" size="sm"><Pencil className="mr-1.5 h-4 w-4" /> Edit</Button>} />
                {can("member:manage") && <TransferDialog member={m} />}
              </div>
            )}
            <div className="mt-6 w-full space-y-3 border-t pt-4 text-left text-sm">
              <p className="flex items-center gap-2"><Building2 className="h-4 w-4 text-muted-foreground" /><Link className="hover:text-primary" href={`/dashboard/branches/${m.branchId}`}>{branchName(m.branchId)}</Link></p>
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" />{m.city}, {country?.flag} {country?.name}</p>
              <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-muted-foreground" />Registered {formatDate(m.registeredAt)}</p>
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" />{showContact ? m.email : maskEmail(m.email)}</p>
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" />{showContact ? m.phone : maskPhone(m.phone)}</p>
              {!showContact && <p className="flex items-center gap-1.5 rounded-md bg-secondary px-2 py-1.5 text-xs text-muted-foreground"><Lock className="h-3 w-3" /> Contact details are private for your role.</p>}
            </div>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Event registrations ({regs.length})</CardTitle></CardHeader>
          <CardContent className="space-y-2">{regs.length ? regs.map((e) => <EventRow key={e!.id} event={e!} />) : <EmptyState title="No event registrations" />}</CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Dhamma classes ({classes.length})</CardTitle></CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            {classes.map((c) => (
              <Link key={c.id} href={`/dashboard/classes/${c.id}`} className="flex items-center gap-3 rounded-lg border p-3 hover:border-primary/40">
                <BookOpen className="h-5 w-5 text-gold" />
                <div className="flex-1"><p className="text-sm font-medium">{c.name}</p><p className="text-xs text-muted-foreground">{c.instructor}</p></div>
                <StatusBadge status={c.status} />
              </Link>
            ))}
            {!classes.length && <div className="sm:col-span-2"><EmptyState title="Not enrolled in any classes" /></div>}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export default function MemberProfilePage() {
  return <SectionGuard section="members"><MemberProfile /></SectionGuard>;
}
