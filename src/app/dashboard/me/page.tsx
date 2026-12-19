"use client";

import Link from "next/link";
import { BookOpen, CalendarDays, Megaphone, Network } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnnouncementItem, EventRow } from "@/components/events/event-row";
import { EmptyState, PageHeader, SectionGuard, StatCard } from "@/components/shared";
import { isUpcoming, useScoped } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";

function MemberPortalContent() {
  const scoped = useScoped();
  const { role } = useRole();
  const upcomingEvents = scoped.events
    .filter((e) => e.status === "Upcoming" && isUpcoming(e.start))
    .sort((a, b) => a.start.localeCompare(b.start));
  const enrollingClasses = scoped.classes.filter((c) => c.status !== "Completed");
  const publishedAnnouncements = scoped.announcements
    .filter((a) => a.status === "Published")
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return (
    <>
      <PageHeader
        title="Member Portal"
        description={`Signed in as ${role}. Browse upcoming Dhamma events, classes, and announcements.`}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Upcoming Events" value={upcomingEvents.length} icon={CalendarDays} />
        <StatCard label="Active Classes" value={enrollingClasses.length} icon={BookOpen} tone="gold" />
        <StatCard label="Announcements" value={publishedAnnouncements.length} icon={Megaphone} tone="sage" />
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
            <CardTitle className="text-base">Recent announcements</CardTitle>
            <Link href="/dashboard/announcements" className="text-xs text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {publishedAnnouncements.length ? publishedAnnouncements.slice(0, 4).map((a) => <AnnouncementItem key={a.id} a={a} />) : <EmptyState title="No announcements yet" />}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export default function MemberPortalPage() {
  return <SectionGuard section="me"><MemberPortalContent /></SectionGuard>;
}
