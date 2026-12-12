"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Building2, CalendarDays, Clock, MapPin, Pencil, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AssignAdminDialog, BranchFormDialog } from "@/components/branches/branch-dialogs";
import { ChartCard, DonutChart, SimpleBarChart } from "@/components/dashboard/charts";
import { AnnouncementItem, EventRow } from "@/components/events/event-row";
import { MemberTable } from "@/components/members/member-table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState, MemberAvatar, SectionGuard, StatCard, StatusBadge } from "@/components/shared";
import { useLookups } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";
import { toast } from "sonner";

function BranchDetail() {
  const { id } = useParams<{ id: string }>();
  const tab = useSearchParams().get("tab") ?? "overview";
  const { data, remove, upsert } = useStore();
  const { can, scopeBranchId } = useRole();
  const { countryById, adminsOf, registrationsOf } = useLookups();
  const branch = data.branches.find((b) => b.id === id);

  if (!branch) return <EmptyState icon={Building2} title="Branch not found" action={<Button asChild><Link href="/dashboard/branches">Back to branches</Link></Button>} />;
  if (scopeBranchId && scopeBranchId !== branch.id) {
    return <EmptyState icon={Building2} title="Outside your branch scope" description="Branch Admins can only manage their assigned branch in this demo." action={<Button asChild><Link href={`/dashboard/branches/${scopeBranchId}`}>Go to my branch</Link></Button>} />;
  }

  const country = countryById.get(branch.countryId);
  const members = data.members.filter((m) => m.branchId === branch.id);
  const admins = adminsOf(branch);
  const events = data.events.filter((e) => e.branchId === branch.id).sort((a, b) => a.start.localeCompare(b.start));
  const upcoming = events.filter((e) => e.status === "Upcoming");
  const announcements = data.announcements.filter((a) => a.targetId === branch.id || (a.scope === "Country" && a.targetId === branch.countryId));
  const statusData = (["Active", "Approved", "Pending", "Inactive"] as const).map((s) => ({ name: s, value: members.filter((m) => m.status === s).length })).filter((d) => d.value);
  const participation = events.filter((e) => e.status !== "Cancelled").map((e) => ({ name: e.title.slice(0, 18), registrations: registrationsOf(e.id).length, capacity: e.capacity }));
  const canManage = can("branch:manage");
  const canAssign = canManage || scopeBranchId === branch.id;

  return (
    <>
      <Link href="/dashboard/branches" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" /> All branches</Link>
      <div className="relative mb-6 overflow-hidden rounded-2xl border bg-primary p-6 text-primary-foreground md:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gold/30 blur-3xl" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm opacity-80">{country?.flag} {country?.name} · Dhamma Lann</p>
            <h1 className="mt-1 font-serif text-3xl font-semibold">{branch.name}</h1>
            <p className="mt-2 max-w-2xl text-sm opacity-85">{branch.description}</p>
            <p className="mt-3 flex flex-wrap gap-4 text-xs opacity-80">
              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{branch.address}, {branch.city}</span>
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{branch.timezone}</span>
              <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />Est. {branch.established}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={branch.status} className="bg-white/90" />
            {canManage && <BranchFormDialog branch={branch} trigger={<Button variant="secondary" size="sm"><Pencil className="mr-1.5 h-4 w-4" /> Edit</Button>} />}
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Members" value={members.length} icon={Users} />
        <StatCard label="Active members" value={members.filter((m) => m.status === "Active").length} icon={Users} tone="sage" />
        <StatCard label="Upcoming events" value={upcoming.length} icon={CalendarDays} tone="gold" />
        <StatCard label="Administrators" value={admins.length} icon={UserPlus} tone="amber" />
      </div>

      <Tabs defaultValue={tab}>
        <TabsList className="mb-4 flex h-auto flex-wrap justify-start">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="admins">Administrators</TabsTrigger>
          <TabsTrigger value="members">Members ({members.length})</TabsTrigger>
          <TabsTrigger value="events">Events ({events.length})</TabsTrigger>
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="grid gap-6 lg:grid-cols-3">
          <ChartCard title="Membership status">{statusData.length ? <DonutChart data={statusData} height={220} /> : <EmptyState title="No members yet" />}</ChartCard>
          <ChartCard title="Event registrations" description="Registrations vs capacity" className="lg:col-span-2">
            {participation.length ? <SimpleBarChart data={participation} bars={[{ key: "registrations", label: "Registrations" }, { key: "capacity", label: "Capacity" }]} height={220} /> : <EmptyState title="No events yet" />}
          </ChartCard>
          <Card className="lg:col-span-3">
            <CardHeader><CardTitle className="text-base">Next up</CardTitle></CardHeader>
            <CardContent className="space-y-2">{upcoming.slice(0, 3).map((e) => <EventRow key={e.id} event={e} />)}{!upcoming.length && <EmptyState title="No upcoming events" />}</CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="admins">
          <div className="mb-3 flex justify-end">{canAssign && <AssignAdminDialog branch={branch} trigger={<Button size="sm"><UserPlus className="mr-1.5 h-4 w-4" /> Assign administrator</Button>} />}</div>
          {admins.length === 0 ? <EmptyState title="No administrators assigned" /> : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {admins.map((a) => (
                <Card key={a.id}>
                  <CardContent className="flex items-center gap-3 p-4">
                    <MemberAvatar name={a.member!.name} className="h-11 w-11" />
                    <div className="flex-1">
                      <Link href={`/dashboard/members/${a.memberId}`} className="font-medium hover:text-primary">{a.member!.name}</Link>
                      <p className="text-xs text-muted-foreground">{a.title}</p>
                    </div>
                    {canAssign && (
                      <ConfirmDialog
                        trigger={<Button variant="ghost" size="sm" className="text-muted-foreground">Remove</Button>}
                        title="Remove administrator?"
                        description={`${a.member!.name} will remain a member but lose the ${a.title} role.`}
                        destructive confirmLabel="Remove"
                        onConfirm={() => { remove("admins", a.id); upsert("branches", { ...branch, adminIds: branch.adminIds.filter((x) => x !== a.id) }); toast.success("Administrator removed"); }}
                      />
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="members"><MemberTable members={members} showBranch={false} /></TabsContent>
        <TabsContent value="events" className="space-y-2">{events.length ? events.map((e) => <EventRow key={e.id} event={e} />) : <EmptyState title="No events for this branch" />}</TabsContent>
        <TabsContent value="announcements" className="space-y-3">{announcements.length ? announcements.map((a) => <AnnouncementItem key={a.id} a={a} />) : <EmptyState title="No announcements" />}</TabsContent>
      </Tabs>
    </>
  );
}

export default function BranchDetailPage() {
  return <SectionGuard section="branches"><Suspense><BranchDetail /></Suspense></SectionGuard>;
}
