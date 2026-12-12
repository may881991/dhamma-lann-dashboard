"use client";

import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { CalendarDays, List, Plus, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CATEGORIES, CATEGORY_COLORS, EventFormDialog } from "@/components/events/event-form";
import { EventRow } from "@/components/events/event-row";
import { EmptyState, PageHeader, SectionGuard } from "@/components/shared";
import { FilterSelect, SearchInput, Toolbar } from "@/components/shared/filters";
import { useScoped } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";

const EventCalendar = dynamic(() => import("@/components/events/event-calendar"), { ssr: false, loading: () => <Skeleton className="h-[600px]" /> });

function EventsContent() {
  const params = useSearchParams();
  const router = useRouter();
  const scoped = useScoped();
  const { can } = useRole();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [branch, setBranch] = useState("all");
  const [format, setFormat] = useState("all");
  const [status, setStatus] = useState("all");

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return scoped.events
      .filter((e) =>
        (category === "all" || e.category === category) &&
        (branch === "all" || (branch === "central" ? e.branchId === null : e.branchId === branch)) &&
        (format === "all" || e.format === format) &&
        (status === "all" || e.status === status) &&
        (!t || e.title.toLowerCase().includes(t)))
      .sort((a, b) => a.start.localeCompare(b.start));
  }, [scoped.events, q, category, branch, format, status]);

  return (
    <>
      <PageHeader
        title="Events"
        description="Morning Dhamma talks, Sayar Gyi ceremonies, courses and community gatherings."
        actions={can("event:manage") && <EventFormDialog trigger={<Button id="create-event"><Plus className="mr-1.5 h-4 w-4" /> Create event</Button>} defaultOpen={params.get("new") === "1"} onOpenChange={(o) => { if (!o && params.get("new")) router.replace("/dashboard/events"); }} />}
      />
      <div className="mb-4 flex flex-wrap gap-3 text-xs">
        {CATEGORIES.map((c) => (
          <button key={c} onClick={() => setCategory(category === c ? "all" : c)} className={`flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 transition ${category === c ? "ring-2 ring-primary" : "hover:border-primary/40"}`} aria-pressed={category === c}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: CATEGORY_COLORS[c] }} />{c}
          </button>
        ))}
      </div>
      <Toolbar>
        <SearchInput id="event-search" value={q} onChange={setQ} placeholder="Search events…" className="sm:w-64" />
        <FilterSelect id="event-category" value={category} onChange={setCategory} allLabel="All categories" options={CATEGORIES.map((c) => ({ value: c, label: c }))} />
        <FilterSelect id="event-branch" value={branch} onChange={setBranch} allLabel="All branches" options={[{ value: "central", label: "Central Organization" }, ...scoped.branches.map((b) => ({ value: b.id, label: b.name }))]} />
        <FilterSelect id="event-format" value={format} onChange={setFormat} allLabel="All formats" options={["Online", "In-person", "Hybrid"].map((f) => ({ value: f, label: f }))} className="sm:w-36" />
        <FilterSelect id="event-status" value={status} onChange={setStatus} allLabel="All statuses" options={["Upcoming", "Completed", "Cancelled"].map((f) => ({ value: f, label: f }))} className="sm:w-36" />
      </Toolbar>
      <Tabs defaultValue="calendar">
        <TabsList className="mb-4">
          <TabsTrigger value="calendar" className="gap-1.5"><CalendarDays className="h-4 w-4" /> Calendar</TabsTrigger>
          <TabsTrigger value="list" className="gap-1.5"><List className="h-4 w-4" /> List ({filtered.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="calendar"><Card><CardContent className="p-3 md:p-5"><EventCalendar events={filtered} /></CardContent></Card></TabsContent>
        <TabsContent value="list" className="space-y-2">
          {filtered.length ? filtered.map((e) => <EventRow key={e.id} event={e} />) : <EmptyState icon={SearchX} title="No events match" description="Try other filters." />}
        </TabsContent>
      </Tabs>
    </>
  );
}

export default function EventsPage() {
  return <SectionGuard section="events"><Suspense><EventsContent /></Suspense></SectionGuard>;
}
