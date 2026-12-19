"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowRight, BookOpen, Building2, CalendarDays, Hourglass, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, MemberAvatar, PageHeader, SectionGuard, StatCard, StatusBadge } from "@/components/shared";
import { useLookups, useScoped, isUpcoming } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";
import { formatDate, formatTime } from "@/lib/utils";

const EventCalendar = dynamic(() => import("@/components/events/event-calendar"), {
  ssr: false,
  loading: () => <Skeleton className="h-[520px]" />,
});

function DashboardContent() {
  const scoped = useScoped();
  const { role, scopeBranchId, can } = useRole();
  const { branchName, primaryAdmin, activeEventsOf } = useLookups();
  const branches = scopeBranchId ? scoped.branches.filter((b) => b.id === scopeBranchId) : scoped.branches;

  const upcomingEvents = scoped.events.filter((e) => e.status === "Upcoming" && isUpcoming(e.start)).sort((a, b) => a.start.localeCompare(b.start));
  const upcomingClasses = scoped.classes.filter((c) => c.status === "Enrolling");
  const recentClasses = [...scoped.classes].sort((a, b) => b.startDate.localeCompare(a.startDate)).slice(0, 5);
  const pending = scoped.members.filter((m) => m.status === "Pending");
  const recentRegs = [...scoped.members].sort((a, b) => b.registeredAt.localeCompare(a.registeredAt)).slice(0, 6);

  return (
    <>
      <PageHeader
        title={scopeBranchId ? `${branchName(scopeBranchId)} Dashboard` : "Organization Dashboard"}
        description={scopeBranchId ? "Overview of your branch's members, events and activity." : "A calm overview of Dhamma Lann across every country and branch."}
        actions={
          <>
            {can("member:approve") && pending.length > 0 && (
              <Button asChild variant="outline"><Link href="/dashboard/members?status=Pending">Review {pending.length} pending</Link></Button>
            )}
            {can("event:manage") && <Button asChild><Link href="/dashboard/events?new=1">New event</Link></Button>}
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total Members" value={scoped.members.length} icon={Users} hint={`${scoped.members.filter((m) => m.status === "Active").length} active`} />
        <StatCard label={scopeBranchId ? "Branch" : "Total Branches"} value={branches.length} icon={Building2} tone="gold" hint={`${scoped.countries.length} country groups`} />
        <StatCard label="Active Events" value={upcomingEvents.length} icon={CalendarDays} tone="sage" hint="Upcoming & open" />
        <StatCard label="Upcoming Classes" value={upcomingClasses.length} icon={BookOpen} tone="gold" hint="Now enrolling" />
        <StatCard label="Pending Approvals" value={pending.length} icon={Hourglass} tone="amber" hint={role === "Event Coordinator" ? "View only" : "Awaiting review"} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">Recent registrations</CardTitle>
            <Link href="/dashboard/members" className="text-xs text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentRegs.map((m) => (
              <Link key={m.id} href={`/dashboard/members/${m.id}`} className="flex items-center gap-3 rounded-lg p-1.5 hover:bg-secondary">
                <MemberAvatar name={m.name} className="h-8 w-8" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{m.name}</p>
                  <p className="text-xs text-muted-foreground">{branchName(m.branchId)} · {formatDate(m.registeredAt)}</p>
                </div>
                <StatusBadge status={m.status} />
              </Link>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">Upcoming events</CardTitle>
            <Link href="/dashboard/events" className="text-xs text-primary hover:underline">Calendar</Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcomingEvents.slice(0, 5).map((e) => (
              <Link key={e.id} href={`/dashboard/events/${e.id}`} className="flex items-center gap-3 rounded-lg border bg-background/60 p-3 transition hover:border-primary/40">
                <div className="grid w-12 shrink-0 place-items-center rounded-lg bg-primary/10 py-1.5 text-primary">
                  <span className="text-[10px] uppercase">{formatDate(e.start, { month: "short" })}</span>
                  <span className="font-serif text-lg font-semibold leading-none">{formatDate(e.start, { day: "numeric" })}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{e.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{formatTime(e.start)} · {branchName(e.branchId)}</p>
                </div>
                <StatusBadge status={e.format} />
              </Link>
            ))}
            {!upcomingEvents.length && <EmptyState title="No upcoming events" />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">Dhamma classes</CardTitle>
            <Link href="/dashboard/classes" className="text-xs text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentClasses.map((c) => (
              <Link key={c.id} href={`/dashboard/classes/${c.id}`} className="flex items-center gap-3 rounded-lg border bg-background/60 p-3 transition hover:border-primary/40">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gold-soft text-amber-800">
                  <BookOpen className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.instructor} · {formatDate(c.startDate)} · {c.sessions.length} sessions</p>
                </div>
                <StatusBadge status={c.status} />
              </Link>
            ))}
            {!recentClasses.length && <EmptyState title="No Dhamma classes yet" />}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base">Event calendar</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/events">Manage events <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </CardHeader>
        <CardContent className="p-3 md:p-5">
          <EventCalendar events={scoped.events} />
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base">Branch activity overview</CardTitle>
          {!scopeBranchId && <Button asChild variant="ghost" size="sm"><Link href="/dashboard/branches">All branches <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>}
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Branch</TableHead><TableHead>Administrator</TableHead><TableHead className="text-right">Members</TableHead><TableHead className="text-right">Active events</TableHead><TableHead>Status</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {branches.map((b) => (
                <TableRow key={b.id}>
                  <TableCell><Link href={`/dashboard/branches/${b.id}`} className="font-medium hover:text-primary">{b.name}</Link><p className="text-xs text-muted-foreground">{b.city}</p></TableCell>
                  <TableCell className="text-sm">{primaryAdmin(b)?.member?.name ?? "—"}</TableCell>
                  <TableCell className="text-right">{scoped.members.filter((m) => m.branchId === b.id).length}</TableCell>
                  <TableCell className="text-right">{activeEventsOf(b.id)}</TableCell>
                  <TableCell><StatusBadge status={b.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

export default function DashboardPage() {
  const { role, roleReady } = useRole();
  const router = useRouter();

  useEffect(() => {
    if (roleReady && role === "Member") {
      router.replace("/dashboard/me");
    }
  }, [role, roleReady, router]);

  return <SectionGuard section="dashboard"><DashboardContent /></SectionGuard>;
}
