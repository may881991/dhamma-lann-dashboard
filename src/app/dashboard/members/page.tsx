"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Hourglass, Plus, RefreshCw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MemberFormDialog } from "@/components/members/member-dialogs";
import { MemberTable, PendingActions } from "@/components/members/member-table";
import { EmptyState, MemberAvatar, PageHeader, SectionGuard } from "@/components/shared";
import { FilterSelect, SearchInput, Toolbar } from "@/components/shared/filters";
import { useLookups, useScoped } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";
import { formatDate } from "@/lib/utils";

function MembersContent() {
  const params = useSearchParams();
  const scoped = useScoped();
  const { refresh } = useStore();
  const { can, scopeBranchId } = useRole();
  const { branchName } = useLookups();
  const [q, setQ] = useState("");
  const [branch, setBranch] = useState("all");
  const [country, setCountry] = useState("all");
  const [status, setStatus] = useState(params.get("status") ?? "all");
  const [tab, setTab] = useState(params.get("status") === "Pending" ? "pending" : "all");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return scoped.members
      .filter((m) => (branch === "all" || m.branchId === branch) && (country === "all" || m.countryId === country) && (status === "all" || m.status === status) && (!t || m.name.toLowerCase().includes(t)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [scoped.members, q, branch, country, status]);

  const pending = scoped.members.filter((m) => m.status === "Pending").sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
  const branchOptions = (scopeBranchId ? scoped.branches.filter((b) => b.id === scopeBranchId) : scoped.branches).filter((b) => country === "all" || b.countryId === country);
  const counts = (["Active", "Approved", "Pending", "Inactive"] as const).map((s) => ({ s, n: scoped.members.filter((m) => m.status === s).length }));

  return (
    <>
      <PageHeader
        title="Members"
        description={scopeBranchId ? `Members of ${branchName(scopeBranchId)}.` : "Centralized member management across all branches."}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={refreshing}
              onClick={async () => { setRefreshing(true); await refresh(); setRefreshing(false); }}
            >
              <RefreshCw className={`mr-1.5 h-4 w-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh
            </Button>
            {(can("member:manage") || can("member:approve")) && <MemberFormDialog trigger={<Button id="add-member"><Plus className="mr-1.5 h-4 w-4" /> Add member</Button>} />}
          </>
        }
      />
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {counts.map(({ s, n }) => (
          <button key={s} onClick={() => { setStatus(status === s ? "all" : s); setTab("all"); }}
            className={`rounded-xl border bg-card p-4 text-left transition hover:shadow-sm ${status === s ? "ring-2 ring-primary" : ""}`} aria-pressed={status === s}>
            <p className="text-xs text-muted-foreground">{s}</p>
            <p className="font-serif text-2xl font-semibold">{n}</p>
          </button>
        ))}
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="all" className="gap-1.5"><Users className="h-4 w-4" /> All members</TabsTrigger>
          <TabsTrigger value="pending" className="gap-1.5"><Hourglass className="h-4 w-4" /> Pending approvals {pending.length > 0 && <span className="rounded-full bg-amber-500 px-1.5 text-[10px] text-white">{pending.length}</span>}</TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <Toolbar>
            <SearchInput id="member-search" value={q} onChange={setQ} placeholder="Search members by name…" className="sm:w-72" />
            {!scopeBranchId && <FilterSelect id="member-country" value={country} onChange={(v) => { setCountry(v); setBranch("all"); }} allLabel="All countries" options={scoped.countries.map((c) => ({ value: c.id, label: `${c.flag} ${c.name}` }))} />}
            {!scopeBranchId && <FilterSelect id="member-branch" value={branch} onChange={setBranch} allLabel="All branches" options={branchOptions.map((b) => ({ value: b.id, label: b.name }))} />}
            <FilterSelect id="member-status" value={status} onChange={setStatus} allLabel="All statuses" options={["Pending", "Approved", "Active", "Inactive"].map((s) => ({ value: s, label: s }))} />
          </Toolbar>
          <MemberTable members={filtered} />
        </TabsContent>
        <TabsContent value="pending">
          {pending.length === 0 ? (
            <EmptyState icon={Hourglass} title="All caught up" description="There are no registrations waiting for approval." />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {pending.map((m) => (
                <Card key={m.id} className="animate-fade-up">
                  <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                    <MemberAvatar name={m.name} className="h-11 w-11" />
                    <div className="flex-1">
                      <p className="font-medium">{m.name}</p>
                      <p className="text-xs text-muted-foreground">{branchName(m.branchId)} · {m.city} · Registered {formatDate(m.registeredAt)}</p>
                    </div>
                    {can("member:approve") ? <PendingActions member={m} /> : <span className="text-xs text-muted-foreground">View only</span>}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}

export default function MembersPage() {
  return <SectionGuard section="members"><Suspense><MembersContent /></Suspense></SectionGuard>;
}
