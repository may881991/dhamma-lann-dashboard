"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BookOpen, CalendarDays, Globe2, MapPin, Plus, SearchX, UserRound, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ClassFormDialog } from "@/components/classes/class-form";
import { EmptyState, PageHeader, SectionGuard, StatCard, StatusBadge } from "@/components/shared";
import { FilterSelect, SearchInput, Toolbar } from "@/components/shared/filters";
import { useLookups, useScoped } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";
import { formatDate } from "@/lib/utils";

function ClassesContent() {
  const scoped = useScoped();
  const { can } = useRole();
  const { branchName } = useLookups();
  const [q, setQ] = useState("");
  const [branch, setBranch] = useState("all");
  const [format, setFormat] = useState("all");
  const [status, setStatus] = useState("all");

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return scoped.classes
      .filter(
        (c) =>
          (branch === "all" || (branch === "central" ? c.branchId === null : c.branchId === branch)) &&
          (format === "all" || c.format === format) &&
          (status === "all" || c.status === status) &&
          (!t || `${c.name} ${c.instructor} ${c.description}`.toLowerCase().includes(t)),
      )
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
  }, [scoped.classes, q, branch, format, status]);

  const enrollingCount = scoped.classes.filter((c) => c.status === "Enrolling").length;
  const inProgressCount = scoped.classes.filter((c) => c.status === "In Progress").length;
  const totalEnrolled = scoped.classes.reduce((sum, c) => sum + c.enrolledIds.length, 0);

  return (
    <>
      <PageHeader
        title="Dhamma Classes"
        description="Structured Dhamma study courses, meditation groups, and learning materials across branches."
        actions={can("class:manage") && <ClassFormDialog trigger={<Button id="create-class"><Plus className="mr-1.5 h-4 w-4" /> Create class</Button>} />}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Classes" value={scoped.classes.length} icon={BookOpen} />
        <StatCard label="Now Enrolling" value={enrollingCount} icon={CalendarDays} tone="gold" />
        <StatCard label="In Progress" value={inProgressCount} icon={Globe2} tone="sage" />
        <StatCard label="Total Enrollments" value={totalEnrolled} icon={Users} tone="amber" />
      </div>

      <Toolbar>
        <SearchInput id="class-search" value={q} onChange={setQ} placeholder="Search classes or instructors…" className="sm:w-72" />
        <FilterSelect
          id="class-branch"
          value={branch}
          onChange={setBranch}
          allLabel="All branches"
          options={[{ value: "central", label: "Central Organization" }, ...scoped.branches.map((b) => ({ value: b.id, label: b.name }))]}
        />
        <FilterSelect id="class-format" value={format} onChange={setFormat} allLabel="All formats" options={["Online", "In-person"].map((f) => ({ value: f, label: f }))} className="sm:w-36" />
        <FilterSelect id="class-status" value={status} onChange={setStatus} allLabel="All statuses" options={["Enrolling", "In Progress", "Completed"].map((s) => ({ value: s, label: s }))} className="sm:w-40" />
      </Toolbar>

      {filtered.length === 0 ? (
        <EmptyState icon={SearchX} title="No Dhamma classes found" description="Try adjusting your search or filters." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => {
            const pct = Math.min(100, Math.round((c.enrolledIds.length / c.capacity) * 100));
            return (
              <Link key={c.id} href={`/dashboard/classes/${c.id}`} className="group">
                <Card className="flex h-full flex-col transition group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-md">
                  <CardContent className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-amber-800">
                        <BookOpen className="h-5 w-5" />
                      </span>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <StatusBadge status={c.format} />
                        <StatusBadge status={c.status} />
                      </div>
                    </div>
                    <h2 className="mt-3 font-serif text-lg font-semibold group-hover:text-primary">{c.name}</h2>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
                    <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                      <p className="flex items-center gap-2"><UserRound className="h-3.5 w-3.5 text-primary" /> Instructor: <span className="font-medium text-foreground">{c.instructor}</span></p>
                      <p className="flex items-center gap-2">{c.format === "Online" ? <Globe2 className="h-3.5 w-3.5 text-primary" /> : <MapPin className="h-3.5 w-3.5 text-primary" />} {branchName(c.branchId)}</p>
                      <p className="flex items-center gap-2"><CalendarDays className="h-3.5 w-3.5 text-primary" /> Starts {formatDate(c.startDate)} · {c.sessions.length} sessions</p>
                    </div>
                    <div className="mt-auto pt-4">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Enrolled members</span>
                        <span className="font-medium">{c.enrolledIds.length} / {c.capacity}</span>
                      </div>
                      <Progress value={pct} className="h-1.5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}

export default function ClassesPage() {
  return <SectionGuard section="classes"><ClassesContent /></SectionGuard>;
}
