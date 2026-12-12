"use client";

import { useMemo, useState } from "react";
import { ChevronsDownUp, ChevronsUpDown, GitBranch, LayoutGrid, ListTree, Map as MapIcon, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BranchOverviewGrid, GeoOverview, OrgExpandableList, OrgTreeDiagram, type OrgGroup } from "@/components/organization/org-views";
import { EmptyState, PageHeader, SectionGuard } from "@/components/shared";
import { FilterSelect, SearchInput, Toolbar } from "@/components/shared/filters";
import { useStore } from "@/lib/store";

function OrganizationContent() {
  const { data } = useStore();
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("all");
  const [expandKey, setExpandKey] = useState(0);

  const groups: OrgGroup[] = useMemo(() => {
    const term = q.trim().toLowerCase();
    return data.countries
      .filter((c) => country === "all" || c.id === country)
      .map((c) => ({
        country: c,
        branches: data.branches.filter((b) => b.countryId === c.id && (!term || `${b.name} ${b.city}`.toLowerCase().includes(term))),
      }))
      .filter((g) => g.branches.length > 0);
  }, [data, q, country]);

  const empty = <EmptyState icon={SearchX} title="No branches match" description="Try a different search or country filter." action={<Button variant="outline" onClick={() => { setQ(""); setCountry("all"); }}>Clear filters</Button>} />;

  return (
    <>
      <PageHeader
        title="Organization Structure"
        description="How every country group and branch connects to the central Dhamma Lann organization. Click any branch to open its details."
      />
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {["Dhamma Lann", "Country / Regional Groups", "Branches / Communities", "Branch Administrators", "Members"].map((l, i, arr) => (
          <span key={l} className="flex items-center gap-2">
            <span className="rounded-full border bg-card px-2.5 py-1 font-medium text-foreground">{i + 1}. {l}</span>
            {i < arr.length - 1 && <span aria-hidden>→</span>}
          </span>
        ))}
      </div>
      <Toolbar>
        <SearchInput id="org-search" value={q} onChange={setQ} placeholder="Search branches or cities…" className="sm:w-72" />
        <FilterSelect id="org-country" value={country} onChange={setCountry} allLabel="All countries" options={data.countries.map((c) => ({ value: c.id, label: `${c.flag} ${c.name}` }))} />
      </Toolbar>
      <Tabs defaultValue="list">
        <TabsList className="mb-4 flex h-auto w-full flex-wrap justify-start sm:w-auto">
          <TabsTrigger value="list" className="gap-1.5"><ListTree className="h-4 w-4" /> Expandable list</TabsTrigger>
          <TabsTrigger value="tree" className="gap-1.5"><GitBranch className="h-4 w-4" /> Tree diagram</TabsTrigger>
          <TabsTrigger value="grid" className="gap-1.5"><LayoutGrid className="h-4 w-4" /> Branch overview</TabsTrigger>
          <TabsTrigger value="map" className="gap-1.5"><MapIcon className="h-4 w-4" /> Geographic</TabsTrigger>
        </TabsList>
        <TabsContent value="list">
          <div className="mb-3 flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setExpandKey((k) => Math.abs(k) + 1)}><ChevronsUpDown className="mr-1.5 h-4 w-4" /> Expand countries</Button>
            <Button variant="outline" size="sm" onClick={() => setExpandKey((k) => -Math.abs(k) - 1)}><ChevronsDownUp className="mr-1.5 h-4 w-4" /> Collapse all</Button>
          </div>
          {groups.length ? <OrgExpandableList groups={groups} expandAll={expandKey} /> : empty}
        </TabsContent>
        <TabsContent value="tree">{groups.length ? <OrgTreeDiagram groups={groups} /> : empty}</TabsContent>
        <TabsContent value="grid">{groups.length ? <BranchOverviewGrid groups={groups} /> : empty}</TabsContent>
        <TabsContent value="map">{groups.length ? <GeoOverview groups={groups} /> : empty}</TabsContent>
      </Tabs>
    </>
  );
}

export default function OrganizationPage() {
  return <SectionGuard section="organization"><OrganizationContent /></SectionGuard>;
}
