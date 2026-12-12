"use client";

import { useMemo, useState } from "react";
import { Building2, FileEdit, Globe2, Megaphone, Pencil, Plus, SearchX, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AnnouncementFormDialog } from "@/components/announcements/announcement-form";
import { AnnouncementItem } from "@/components/events/event-row";
import { EmptyState, PageHeader, SectionGuard, StatCard } from "@/components/shared";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { FilterSelect, SearchInput, Toolbar } from "@/components/shared/filters";
import { useScoped } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";
import type { Announcement } from "@/types";

function AnnouncementsContent() {
  const scoped = useScoped();
  const { upsert, remove } = useStore();
  const { can, scopeBranchId } = useRole();
  const [q, setQ] = useState("");
  const [scope, setScope] = useState("all");
  const [status, setStatus] = useState("all");
  const canManage = can("announcement:manage");

  const visible = useMemo(() => {
    const t = q.trim().toLowerCase();
    return scoped.announcements
      .filter((a) => canManage || a.status === "Published")
      .filter(
        (a) =>
          (scope === "all" || a.scope === scope) &&
          (status === "all" || a.status === status) &&
          (!t || `${a.title} ${a.body} ${a.author}`.toLowerCase().includes(t)),
      )
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }, [scoped.announcements, canManage, q, scope, status]);

  const canEdit = (a: Announcement) => {
    if (!canManage) return false;
    if (scopeBranchId) return a.scope === "Branch" && a.targetId === scopeBranchId;
    return true;
  };

  const toggleStatus = (a: Announcement) => {
    const next = a.status === "Published" ? "Draft" : "Published";
    upsert("announcements", { ...a, status: next });
    toast.success(next === "Published" ? "Announcement published" : "Moved to draft", { description: a.title });
  };

  const publishedCount = scoped.announcements.filter((a) => a.status === "Published").length;
  const draftCount = scoped.announcements.filter((a) => a.status === "Draft").length;
  const orgCount = scoped.announcements.filter((a) => a.scope === "Organization").length;
  const branchCount = scoped.announcements.filter((a) => a.scope === "Branch").length;

  return (
    <>
      <PageHeader
        title="Announcements"
        description="Organization-wide notices, country updates, and branch-specific announcements."
        actions={canManage && <AnnouncementFormDialog trigger={<Button id="create-announcement"><Plus className="mr-1.5 h-4 w-4" /> New announcement</Button>} />}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Published" value={publishedCount} icon={Megaphone} />
        <StatCard label="Drafts" value={draftCount} icon={FileEdit} tone="amber" />
        <StatCard label="Organization-wide" value={orgCount} icon={Globe2} tone="gold" />
        <StatCard label="Branch-specific" value={branchCount} icon={Building2} tone="sage" />
      </div>

      <Toolbar>
        <SearchInput id="announcement-search" value={q} onChange={setQ} placeholder="Search announcements…" className="sm:w-72" />
        <FilterSelect
          id="announcement-scope"
          value={scope}
          onChange={setScope}
          allLabel="All audiences"
          options={[
            { value: "Organization", label: "Organization-wide" },
            { value: "Country", label: "Country / Regional" },
            { value: "Branch", label: "Branch-specific" },
          ]}
        />
        {canManage && (
          <FilterSelect
            id="announcement-status"
            value={status}
            onChange={setStatus}
            allLabel="All statuses"
            options={[
              { value: "Published", label: "Published" },
              { value: "Draft", label: "Draft" },
            ]}
            className="sm:w-36"
          />
        )}
      </Toolbar>

      {visible.length === 0 ? (
        <EmptyState icon={SearchX} title="No announcements found" description="Try adjusting your search or filters." />
      ) : (
        <div className="space-y-3">
          {visible.map((a) => (
            <AnnouncementItem
              key={a.id}
              a={a}
              actions={
                canEdit(a) ? (
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={() => toggleStatus(a)} aria-label={a.status === "Published" ? "Move to draft" : "Publish"}>
                      <Send className="mr-1 h-3.5 w-3.5" /> {a.status === "Published" ? "Unpublish" : "Publish"}
                    </Button>
                    <AnnouncementFormDialog
                      announcement={a}
                      trigger={<Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Edit ${a.title}`}><Pencil className="h-4 w-4" /></Button>}
                    />
                    <ConfirmDialog
                      trigger={<Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" aria-label={`Delete ${a.title}`}><Trash2 className="h-4 w-4" /></Button>}
                      title="Delete announcement?"
                      description={`"${a.title}" will be removed from your browser's demo data.`}
                      confirmLabel="Delete"
                      destructive
                      onConfirm={() => { remove("announcements", a.id); toast("Announcement deleted"); }}
                    />
                  </div>
                ) : undefined
              }
            />
          ))}
        </div>
      )}
    </>
  );
}

export default function AnnouncementsPage() {
  return <SectionGuard section="announcements"><AnnouncementsContent /></SectionGuard>;
}
