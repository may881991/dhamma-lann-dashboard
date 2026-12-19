"use client";

import Link from "next/link";
import { BookOpen, CalendarDays, Network } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EventRow } from "@/components/events/event-row";
import { EmptyState, PageHeader, SectionGuard, StatCard, StatusBadge } from "@/components/shared";
import { isUpcoming, useScoped } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";
import { formatDate } from "@/lib/utils";

function MemberPortalContent() {
  const scoped = useScoped();
  const { role } = useRole();
  const upcomingEvents = scoped.events
    .filter((e) => e.status === "Upcoming" && isUpcoming(e.start))
    .sort((a, b) => a.start.localeCompare(b.start));
  const activeClasses = [...scoped.classes]
    .filter((c) => c.status !== "Completed")
    .sort((a, b) => b.startDate.localeCompare(a.startDate));

  return (
    <>
      <PageHeader
        title="Member Portal"
        description={`Signed in as ${role}. Browse upcoming Dhamma events and classes.`}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Upcoming Events" value={upcomingEvents.length} icon={CalendarDays} />
        <StatCard label="Active Classes" value={activeClasses.length} icon={BookOpen} tone="gold" />
        <StatCard label="Branches" value={scoped.branches.length} icon={Network} tone="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">Upcoming events</CardTitle>
            <Link href="/dashboard/events" className="text-xs text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcomingEvents.length ? upcomingEvents.slice(0, 5).map((e) => <EventRow key={e.id} event={e} />) : <EmptyState title="No upcoming events yet" />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">Dhamma classes</CardTitle>
            <Link href="/dashboard/classes" className="text-xs text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {activeClasses.length ? (
              activeClasses.slice(0, 5).map((c) => (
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
              ))
            ) : (
              <EmptyState title="No Dhamma classes yet" />
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export default function MemberPortalPage() {
  return <SectionGuard section="me"><MemberPortalContent /></SectionGuard>;
}
