"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, MoreHorizontal, SearchX, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState, MemberAvatar, StatusBadge } from "@/components/shared";
import { MemberFormDialog, TransferDialog } from "@/components/members/member-dialogs";
import { useLookups } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";
import { formatDate, maskEmail, maskPhone } from "@/lib/utils";
import type { Member } from "@/types";

export function useMemberActions() {
  const { upsert, remove } = useStore();
  return {
    approve: (m: Member) => { upsert("members", { ...m, status: "Approved" }); toast.success("Registration approved", { description: `${m.name} is now an approved member.` }); },
    reject: (m: Member) => { remove("members", m.id); toast("Registration rejected", { description: `${m.name}'s request was removed.` }); },
    setStatus: (m: Member, status: Member["status"]) => { upsert("members", { ...m, status }); toast.success(`Marked as ${status}`, { description: m.name }); },
  };
}

export function PendingActions({ member, size = "sm" }: { member: Member; size?: "sm" | "default" }) {
  const { approve, reject } = useMemberActions();
  return (
    <div className="flex gap-1.5">
      <ConfirmDialog
        trigger={<Button size={size} className="h-8 gap-1"><Check className="h-4 w-4" /> Approve</Button>}
        title={`Approve ${member.name}?`}
        description="They will become an approved member of their branch and can register for events."
        confirmLabel="Approve"
        onConfirm={() => approve(member)}
      />
      <ConfirmDialog
        trigger={<Button size={size} variant="outline" className="h-8 gap-1"><X className="h-4 w-4" /> Reject</Button>}
        title={`Reject ${member.name}'s registration?`}
        description="The registration request will be removed. This cannot be undone in the demo (except by resetting demo data)."
        confirmLabel="Reject"
        destructive
        onConfirm={() => reject(member)}
      />
    </div>
  );
}

const PAGE = 12;

export function MemberTable({ members, showBranch = true }: { members: Member[]; showBranch?: boolean }) {
  const { can } = useRole();
  const { branchName, countryById } = useLookups();
  const { setStatus } = useMemberActions();
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(members.length / PAGE));
  const current = Math.min(page, pages - 1);
  const rows = useMemo(() => members.slice(current * PAGE, current * PAGE + PAGE), [members, current]);
  const showContact = can("member:viewContact");
  const canManage = can("member:manage") || can("member:approve");

  if (!members.length) return <EmptyState icon={SearchX} title="No members found" description="Try adjusting the search or filters." />;

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead>Member</TableHead>
              {showBranch && <TableHead>Branch</TableHead>}
              <TableHead className="hidden md:table-cell">Location</TableHead>
              <TableHead className="hidden lg:table-cell">Contact</TableHead>
              <TableHead className="hidden sm:table-cell">Registered</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((m) => {
              const c = countryById.get(m.countryId);
              return (
                <TableRow key={m.id}>
                  <TableCell>
                    <Link href={`/dashboard/members/${m.id}`} className="flex items-center gap-3 hover:text-primary">
                      <MemberAvatar name={m.name} />
                      <span className="font-medium">{m.name}</span>
                    </Link>
                  </TableCell>
                  {showBranch && <TableCell className="text-sm">{branchName(m.branchId)}</TableCell>}
                  <TableCell className="hidden text-sm md:table-cell">{c?.flag} {m.city}</TableCell>
                  <TableCell className="hidden text-xs text-muted-foreground lg:table-cell">
                    {showContact ? <>{m.email}<br />{m.phone}</> : <>{maskEmail(m.email)}<br />{maskPhone(m.phone)}</>}
                  </TableCell>
                  <TableCell className="hidden text-sm sm:table-cell">{formatDate(m.registeredAt)}</TableCell>
                  <TableCell><StatusBadge status={m.status} /></TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      {m.status === "Pending" && can("member:approve") && <div className="hidden xl:block"><PendingActions member={m} /></div>}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={`Actions for ${m.name}`}><MoreHorizontal className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild><Link href={`/dashboard/members/${m.id}`}>View profile</Link></DropdownMenuItem>
                          {canManage && (
                            <>
                              <MemberFormDialog member={m} trigger={<DropdownMenuItem onSelect={(e) => e.preventDefault()}>Edit details</DropdownMenuItem>} />
                              {can("member:manage") && <TransferDialog member={m} trigger={<DropdownMenuItem onSelect={(e) => e.preventDefault()}>Transfer branch</DropdownMenuItem>} />}
                              <DropdownMenuSeparator />
                              {m.status === "Pending" && <DropdownMenuItem onClick={() => setStatus(m, "Approved")}>Approve</DropdownMenuItem>}
                              {m.status !== "Active" && m.status !== "Pending" && <DropdownMenuItem onClick={() => setStatus(m, "Active")}>Mark active</DropdownMenuItem>}
                              {m.status !== "Inactive" && m.status !== "Pending" && <DropdownMenuItem onClick={() => setStatus(m, "Inactive")}>Mark inactive</DropdownMenuItem>}
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between border-t px-4 py-3 text-sm text-muted-foreground">
        <span>Showing {current * PAGE + 1}–{Math.min(members.length, (current + 1) * PAGE)} of {members.length}</span>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" className="h-8 w-8" disabled={current === 0} onClick={() => setPage(current - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></Button>
          <span className="px-2">{current + 1} / {pages}</span>
          <Button variant="outline" size="icon" className="h-8 w-8" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>
    </Card>
  );
}
