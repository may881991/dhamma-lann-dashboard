"use client";

import Link from "next/link";
import { useState } from "react";
import { Building2, ChevronRight, Crown, Landmark, ShieldCheck, Users } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MemberAvatar, StatusBadge } from "@/components/shared";
import { useLookups } from "@/hooks/use-data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { Branch, CountryGroup } from "@/types";

export interface OrgGroup { country: CountryGroup; branches: Branch[] }

/* ---------- 1. Hierarchical tree diagram ---------- */

function TreeNode({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("relative rounded-xl border bg-card px-4 py-3 shadow-sm", className)}>{children}</div>;
}

export function OrgTreeDiagram({ groups }: { groups: OrgGroup[] }) {
  const { data } = useStore();
  const { membersByBranch, primaryAdmin } = useLookups();
  const central = data.admins.find((a) => a.branchId === null);
  const centralName = central ? data.members.find((m) => m.id === central.memberId)?.name : undefined;
  return (
    <div className="overflow-x-auto pb-4">
      <div className="mx-auto flex min-w-max flex-col items-center px-4">
        <TreeNode className="border-primary bg-primary text-primary-foreground">
          <div className="flex items-center gap-3">
            <Landmark className="h-6 w-6" />
            <div>
              <p className="font-serif text-lg font-semibold">{data.organization.name} <span className="font-normal opacity-80">· {data.organization.nameMy}</span></p>
              <p className="text-xs opacity-80">Central Administration{centralName ? ` · ${centralName}` : ""} · {data.members.length} members</p>
            </div>
          </div>
        </TreeNode>
        <div className="h-6 w-px bg-border" />
        <div className="flex gap-6">
          {groups.map((g, gi) => (
            <div key={g.country.id} className="relative flex flex-col items-center">
              {/* horizontal connector */}
              {groups.length > 1 && (
                <span className={cn("absolute top-0 h-px bg-border", gi === 0 ? "left-1/2 right-[-12px]" : gi === groups.length - 1 ? "left-[-12px] right-1/2" : "-left-3 -right-3")} />
              )}
              <div className="h-5 w-px bg-border" />
              <TreeNode className="border-gold/60 bg-gold-soft/70">
                <p className="text-sm font-semibold">{g.country.flag} {g.country.name}</p>
                <p className="text-[11px] text-muted-foreground">{g.country.region} · {g.branches.reduce((s, b) => s + (membersByBranch.get(b.id)?.length ?? 0), 0)} members</p>
              </TreeNode>
              <div className="h-5 w-px bg-border" />
              <div className="flex flex-col gap-3 border-l border-dashed border-border pl-4">
                {g.branches.map((b) => {
                  const admin = primaryAdmin(b);
                  return (
                    <Link key={b.id} href={`/dashboard/branches/${b.id}`} className="group">
                      <TreeNode className="w-56 transition group-hover:-translate-y-0.5 group-hover:border-primary/50 group-hover:shadow-md">
                        <span className="absolute -left-4 top-1/2 h-px w-4 bg-border" />
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-medium group-hover:text-primary">{b.name}</p>
                          <span className="flex items-center gap-1 text-xs text-muted-foreground"><Users className="h-3 w-3" />{membersByBranch.get(b.id)?.length ?? 0}</span>
                        </div>
                        <div className="mt-2 flex items-center gap-2 border-t pt-2">
                          {admin?.member ? <MemberAvatar name={admin.member.name} className="h-6 w-6" /> : null}
                          <p className="truncate text-xs text-muted-foreground">{admin?.member?.name ?? "No administrator"}</p>
                        </div>
                      </TreeNode>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. Expandable list ---------- */

function BranchRow({ branch }: { branch: Branch }) {
  const [open, setOpen] = useState(false);
  const { membersByBranch, adminsOf } = useLookups();
  const members = membersByBranch.get(branch.id) ?? [];
  const admins = adminsOf(branch);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-lg border bg-background/70">
      <div className="flex items-center gap-2 p-2.5">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon" className="h-7 w-7" aria-label={`${open ? "Collapse" : "Expand"} ${branch.name}`}>
            <ChevronRight className={cn("h-4 w-4 transition-transform", open && "rotate-90")} />
          </Button>
        </CollapsibleTrigger>
        <Building2 className="h-4 w-4 text-primary" />
        <Link href={`/dashboard/branches/${branch.id}`} className="font-medium hover:text-primary">{branch.name}</Link>
        <span className="hidden text-xs text-muted-foreground sm:inline">· {branch.city}</span>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-xs text-muted-foreground md:inline">Admin: {admins.find((a) => a.title === "Branch Admin")?.member?.name ?? "—"}</span>
          <span className="rounded-full bg-secondary px-2 py-0.5 text-xs">{members.length} members</span>
          <StatusBadge status={branch.status} className="hidden sm:inline-flex" />
        </div>
      </div>
      <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
        <div className="grid gap-4 border-t p-4 md:grid-cols-2">
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5" /> Administrators</p>
            <ul className="space-y-2">
              {admins.map((a) => (
                <li key={a.id} className="flex items-center gap-2 text-sm">
                  <MemberAvatar name={a.member!.name} className="h-7 w-7" />
                  <Link href={`/dashboard/members/${a.memberId}`} className="hover:text-primary">{a.member!.name}</Link>
                  <span className="text-xs text-muted-foreground">· {a.title}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground"><Users className="h-3.5 w-3.5" /> Members ({members.length})</p>
            <div className="flex flex-wrap gap-1.5">
              {members.slice(0, 12).map((m) => (
                <Link key={m.id} href={`/dashboard/members/${m.id}`} className="rounded-full border bg-card px-2.5 py-1 text-xs hover:border-primary/50">{m.name}</Link>
              ))}
              {members.length > 12 && <Link href={`/dashboard/branches/${branch.id}?tab=members`} className="rounded-full px-2.5 py-1 text-xs text-primary">+{members.length - 12} more</Link>}
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function OrgExpandableList({ groups, expandAll }: { groups: OrgGroup[]; expandAll: number }) {
  const { membersByBranch } = useLookups();
  const { data } = useStore();
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <Crown className="h-5 w-5 text-gold" />
        <p className="font-serif text-lg font-semibold">{data.organization.name} — Central Administration</p>
      </div>
      <div className="space-y-3 border-l-2 border-gold/30 pl-4">
        {groups.map((g) => (
          <CountryGroupRow key={`${g.country.id}-${expandAll}`} group={g} defaultOpen={expandAll >= 0} count={g.branches.reduce((s, b) => s + (membersByBranch.get(b.id)?.length ?? 0), 0)} />
        ))}
      </div>
    </div>
  );
}

function CountryGroupRow({ group, defaultOpen, count }: { group: OrgGroup; defaultOpen: boolean; count: number }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="flex w-full items-center gap-2 rounded-lg bg-gold-soft/60 px-3 py-2.5 text-left hover:bg-gold-soft">
        <ChevronRight className={cn("h-4 w-4 transition-transform", open && "rotate-90")} />
        <span className="text-lg">{group.country.flag}</span>
        <span className="font-semibold">{group.country.name}</span>
        <span className="text-xs text-muted-foreground">· {group.country.region}</span>
        <span className="ml-auto text-xs text-muted-foreground">{group.branches.length} branches · {count} members</span>
      </CollapsibleTrigger>
      <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
        <div className="mt-2 space-y-2 pl-6">
          {group.branches.map((b) => <BranchRow key={b.id} branch={b} />)}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

/* ---------- 3. Branch overview grid ---------- */

export function BranchOverviewGrid({ groups }: { groups: OrgGroup[] }) {
  const { membersByBranch, primaryAdmin, activeEventsOf } = useLookups();
  const max = Math.max(1, ...groups.flatMap((g) => g.branches.map((b) => membersByBranch.get(b.id)?.length ?? 0)));
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {groups.flatMap((g) => g.branches.map((b) => {
        const count = membersByBranch.get(b.id)?.length ?? 0;
        return (
          <Link key={b.id} href={`/dashboard/branches/${b.id}`} className="group">
            <Card className="h-full transition group-hover:-translate-y-0.5 group-hover:shadow-md">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">{g.country.flag} {g.country.name}</p>
                    <p className="mt-0.5 font-serif text-lg font-semibold group-hover:text-primary">{b.name}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <p className="font-serif text-3xl font-semibold">{count}</p>
                    <p className="text-xs text-muted-foreground">members</p>
                  </div>
                  <p className="text-right text-xs text-muted-foreground">{activeEventsOf(b.id)} active events<br />Admin: {primaryAdmin(b)?.member?.name ?? "—"}</p>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(count / max) * 100}%` }} />
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      }))}
    </div>
  );
}

/* ---------- 4. Geographic overview ---------- */

export function GeoOverview({ groups }: { groups: OrgGroup[] }) {
  const { membersByBranch } = useLookups();
  const hq = groups.flatMap((g) => g.branches).find((b) => b.id === "br-ygn");
  return (
    <Card>
      <CardContent className="p-4">
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-gradient-to-br from-sage-soft via-background to-gold-soft">
          <svg viewBox="0 0 100 56" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden>
            {hq && groups.flatMap((g) => g.branches).filter((b) => b.id !== hq.id).map((b) => (
              <path key={b.id} d={`M${hq.coords.x},${hq.coords.y * 0.56} Q${(hq.coords.x + b.coords.x) / 2},${Math.min(hq.coords.y, b.coords.y) * 0.56 - 8} ${b.coords.x},${b.coords.y * 0.56}`} fill="none" stroke="hsl(39 46% 57%)" strokeWidth="0.25" strokeDasharray="1 0.8" />
            ))}
          </svg>
          {groups.flatMap((g) => g.branches.map((b) => {
            const count = membersByBranch.get(b.id)?.length ?? 0;
            const size = 18 + count * 1.4;
            return (
              <Link key={b.id} href={`/dashboard/branches/${b.id}`} className="group absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${b.coords.x}%`, top: `${b.coords.y}%` }}>
                <span className={cn("grid place-items-center rounded-full border-2 border-white text-[10px] font-semibold text-white shadow-md transition group-hover:scale-110", b.id === "br-ygn" ? "bg-primary" : "bg-emerald-600/85")} style={{ width: size, height: size }}>{count}</span>
                <span className="absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded bg-card/90 px-1.5 py-0.5 text-[10px] font-medium shadow-sm">{b.name.replace(/ (Branch|Community)$/, "")}</span>
              </Link>
            );
          }))}
          <p className="absolute bottom-2 right-3 text-[10px] text-muted-foreground">Schematic, not to scale · bubble size = members</p>
        </div>
      </CardContent>
    </Card>
  );
}
