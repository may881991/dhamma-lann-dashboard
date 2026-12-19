"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, MemberAvatar } from "@/components/shared";
import { SearchInput } from "@/components/shared/filters";
import { NativeSelect } from "@/components/shared/native-select";
import { createClient } from "@/lib/supabase/client";
import { useStore } from "@/lib/store";
import { formatDate } from "@/lib/utils";
import type { Role } from "@/types";

interface UserRoleRow {
  user_id: string;
  email: string;
  full_name: string;
  role: Exclude<Role, "Public Visitor">;
  branch_id: string | null;
  created_at: string;
}

const ASSIGNABLE_ROLES: Exclude<Role, "Public Visitor">[] = [
  "Member",
  "Event Coordinator",
  "Branch Admin",
  "Organization Admin",
  "Super Admin",
];

export function UserRoleManager() {
  const { data } = useStore();
  const [rows, setRows] = useState<UserRoleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data: userRes } = await supabase.auth.getUser();
    setCurrentUserId(userRes.user?.id ?? null);
    if (!userRes.user) {
      setRows([]);
      setLoading(false);
      return;
    }
    const { data: roleRows, error } = await supabase
      .from("user_roles")
      .select("user_id, email, full_name, role, branch_id, created_at")
      .order("created_at", { ascending: false });
    if (error) {
      toast.error("Failed to load users", { description: error.message });
    } else {
      setRows((roleRows as UserRoleRow[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const superAdminCount = rows.filter((r) => r.role === "Super Admin").length;

  const updateUserRole = async (row: UserRoleRow, nextRole: Exclude<Role, "Public Visitor">, nextBranchId: string | null) => {
    if (row.role === "Super Admin" && nextRole !== "Super Admin" && superAdminCount <= 1) {
      toast.error("Cannot demote the only Super Admin", {
        description: "Assign another Super Admin first so you don't lose admin access.",
      });
      return;
    }

    const branchId = nextRole === "Branch Admin" ? nextBranchId : null;
    setSavingId(row.user_id);
    const supabase = createClient();
    const { error } = await supabase
      .from("user_roles")
      .update({ role: nextRole, branch_id: branchId })
      .eq("user_id", row.user_id);

    setSavingId(null);
    if (error) {
      toast.error("Failed to update role", { description: error.message });
      return;
    }

    setRows((prev) =>
      prev.map((r) => (r.user_id === row.user_id ? { ...r, role: nextRole, branch_id: branchId } : r)),
    );
    toast.success("Role updated", {
      description: `${row.full_name || row.email} is now ${nextRole}.`,
    });
  };

  const term = q.trim().toLowerCase();
  const filtered = rows.filter(
    (r) => !term || `${r.full_name} ${r.email} ${r.role}`.toLowerCase().includes(term),
  );

  return (
    <Card className="lg:col-span-3">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="h-4 w-4 text-primary" /> User Roles & Access
          </CardTitle>
          <CardDescription>
            New sign-ups automatically start as <strong>Member</strong>. Super Admins can change any user&apos;s role below.
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <SearchInput value={q} onChange={setQ} placeholder="Search users…" className="w-full sm:w-56" />
          <Button variant="outline" size="icon" onClick={() => void loadUsers()} disabled={loading} aria-label="Refresh users">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-10 text-sm text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading accounts…
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={Users} title="No accounts found" description="Users who sign up at /signup will appear here as Members." />
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Assigned Branch</TableHead>
                  <TableHead className="hidden sm:table-cell">Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((row) => {
                  const isSelf = row.user_id === currentUserId;
                  const isSaving = savingId === row.user_id;
                  return (
                    <TableRow key={row.user_id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <MemberAvatar name={row.full_name || row.email || "U"} className="h-8 w-8" />
                          <div className="min-w-0">
                            <p className="truncate font-medium">
                              {row.full_name || "Unnamed user"}{" "}
                              {isSelf && <span className="ml-1 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary">You</span>}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{row.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="min-w-[180px]">
                        <NativeSelect
                          aria-label={`Role for ${row.email}`}
                          value={row.role}
                          disabled={isSaving}
                          onChange={(e) => {
                            const nextRole = e.target.value as Exclude<Role, "Public Visitor">;
                            void updateUserRole(row, nextRole, row.branch_id ?? data.branches[0]?.id ?? null);
                          }}
                        >
                          {ASSIGNABLE_ROLES.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </NativeSelect>
                      </TableCell>
                      <TableCell className="min-w-[180px]">
                        {row.role === "Branch Admin" ? (
                          <NativeSelect
                            aria-label={`Branch for ${row.email}`}
                            value={row.branch_id ?? ""}
                            disabled={isSaving}
                            onChange={(e) => void updateUserRole(row, row.role, e.target.value || null)}
                          >
                            <option value="">Select branch…</option>
                            {data.branches.map((b) => (
                              <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                          </NativeSelect>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {row.role === "Super Admin" || row.role === "Organization Admin" ? "All branches" : "—"}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="hidden text-xs text-muted-foreground sm:table-cell">
                        {formatDate(row.created_at)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
