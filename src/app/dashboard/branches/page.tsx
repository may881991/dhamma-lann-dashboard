"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Building2, Eye, LayoutGrid, Pencil, Plus, Rows3, SearchX, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AssignAdminDialog, BranchFormDialog } from "@/components/branches/branch-dialogs";
import { EmptyState, MemberAvatar, PageHeader, SectionGuard, StatusBadge } from "@/components/shared";
import { FilterSelect, SearchInput, Toolbar } from "@/components/shared/filters";
import { useLookups } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";

function BranchesContent() {
  const { data } = useStore();
  const { can, scopeBranchId } = useRole();
  const { countryById, membersByBranch, primaryAdmin, activeEventsOf } = useLookups();
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("all");
  const [status, setStatus] = useState("all");
  const [view, setView] = useState<"table" | "cards">("table");
  const canManage = can("branch:manage");

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return data.branches.filter((b) =>
      (country === "all" || b.countryId === country) &&
      (status === "all" || b.status === status) &&
      (!t || `${b.name} ${b.city}`.toLowerCase().includes(t)));
  }, [data.branches, q, country, status]);

  const actions = (b: (typeof rows)[number]) => (
    <div className="flex justify-end gap-1">
      <Tooltip><TooltipTrigger asChild><Button asChild variant="ghost" size="icon" aria-label={`View ${b.name}`}><Link href={`/dashboard/branches/${b.id}`}><Eye className="h-4 w-4" /></Link></Button></TooltipTrigger><TooltipContent>View details</TooltipContent></Tooltip>
      {canManage && <BranchFormDialog branch={b} trigger={<Button variant="ghost" size="icon" aria-label={`Edit ${b.name}`}><Pencil className="h-4 w-4" /></Button>} />}
      {(canManage || scopeBranchId === b.id) && <AssignAdminDialog branch={b} trigger={<Button variant="ghost" size="icon" aria-label={`Assign admin to ${b.name}`}><UserPlus className="h-4 w-4" /></Button>} />}
    </div>
  );

  return (
    <>
      <PageHeader
        title="Branches"
        description={`${data.branches.length} branches and communities across ${data.countries.length} country groups.`}
        actions={canManage && <BranchFormDialog trigger={<Button id="add-branch"><Plus className="mr-1.5 h-4 w-4" /> Add branch</Button>} />}
      />
      <Toolbar>
        <SearchInput id="branch-search" value={q} onChange={setQ} placeholder="Search branches…" className="sm:w-72" />
        <FilterSelect id="branch-country" value={country} onChange={setCountry} allLabel="All countries" options={data.countries.map((c) => ({ value: c.id, label: `${c.flag} ${c.name}` }))} />
        <FilterSelect id="branch-status" value={status} onChange={setStatus} allLabel="All statuses" options={["Active", "Forming", "Inactive"].map((s) => ({ value: s, label: s }))} />
        <div className="ml-auto hidden gap-1 rounded-lg border bg-card p-0.5 sm:flex">
          <Button size="sm" variant={view === "table" ? "secondary" : "ghost"} onClick={() => setView("table")} aria-label="Table view"><Rows3 className="h-4 w-4" /></Button>
          <Button size="sm" variant={view === "cards" ? "secondary" : "ghost"} onClick={() => setView("cards")} aria-label="Card view"><LayoutGrid className="h-4 w-4" /></Button>
        </div>
      </Toolbar>

      {rows.length === 0 ? (
        <EmptyState icon={SearchX} title="No branches found" description="Adjust your filters or add a new branch." />
      ) : view === "table" ? (
        <Card className="hidden overflow-hidden sm:block">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead>Branch</TableHead><TableHead>Country</TableHead><TableHead>City</TableHead><TableHead>Administrator</TableHead>
                <TableHead className="text-right">Members</TableHead><TableHead className="text-right">Active events</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((b) => {
                const admin = primaryAdmin(b);
                const c = countryById.get(b.countryId);
                return (
                  <TableRow key={b.id} className={scopeBranchId === b.id ? "bg-gold-soft/40" : undefined}>
                    <TableCell>
                      <Link href={`/dashboard/branches/${b.id}`} className="flex items-center gap-2 font-medium hover:text-primary">
                        <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary"><Building2 className="h-4 w-4" /></span>{b.name}
                      </Link>
                    </TableCell>
                    <TableCell>{c?.flag} {c?.name}</TableCell>
                    <TableCell>{b.city}</TableCell>
                    <TableCell>{admin?.member ? <span className="flex items-center gap-2"><MemberAvatar name={admin.member.name} className="h-7 w-7" />{admin.member.name}</span> : <span className="text-muted-foreground">Unassigned</span>}</TableCell>
                    <TableCell className="text-right font-medium">{membersByBranch.get(b.id)?.length ?? 0}</TableCell>
                    <TableCell className="text-right">{activeEventsOf(b.id)}</TableCell>
                    <TableCell><StatusBadge status={b.status} /></TableCell>
                    <TableCell>{actions(b)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      ) : null}

      {rows.length > 0 && (
        <div className={view === "table" ? "grid gap-3 sm:hidden" : "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"}>
          {rows.map((b) => {
            const c = countryById.get(b.countryId);
            return (
              <Card key={b.id} className="transition hover:shadow-md">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{c?.flag} {c?.name} · {b.city}</p>
                      <Link href={`/dashboard/branches/${b.id}`} className="font-serif text-lg font-semibold hover:text-primary">{b.name}</Link>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{b.description}</p>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span><strong>{membersByBranch.get(b.id)?.length ?? 0}</strong> members · <strong>{activeEventsOf(b.id)}</strong> events</span>
                    {actions(b)}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

export default function BranchesPage() {
  return <SectionGuard section="branches"><BranchesContent /></SectionGuard>;
}
