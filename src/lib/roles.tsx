"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Role } from "@/types";

export const ROLES: Role[] = ["Super Admin", "Organization Admin", "Branch Admin", "Event Coordinator", "Member", "Public Visitor"];

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  "Super Admin": "Full access to every branch, member, event, report and setting.",
  "Organization Admin": "Manages organization info, branches, org-wide events and announcements.",
  "Branch Admin": "Manages their assigned branch: members, events, announcements, reports.",
  "Event Coordinator": "Manages assigned events, registrations and attendance.",
  Member: "Views own profile, events, enrolled classes and announcements.",
  "Public Visitor": "Unauthenticated visitor.",
};

export type Section = "dashboard" | "organization" | "branches" | "members" | "events" | "classes" | "announcements" | "reports" | "settings" | "me";

const ACCESS: Record<Role, Section[]> = {
  "Super Admin": ["dashboard", "organization", "branches", "members", "events", "classes", "announcements", "reports", "settings"],
  "Organization Admin": ["dashboard", "organization", "branches", "members", "events", "classes", "announcements", "reports", "settings"],
  "Branch Admin": ["dashboard", "organization", "branches", "members", "events", "classes", "announcements", "reports"],
  "Event Coordinator": ["dashboard", "events", "classes", "announcements"],
  Member: ["me", "events", "classes", "announcements", "organization"],
  "Public Visitor": [],
};

export type Capability =
  | "branch:manage" | "member:manage" | "member:approve" | "member:viewContact"
  | "event:manage" | "class:manage" | "announcement:manage" | "settings:manage" | "event:register";

const CAPS: Record<Role, Capability[]> = {
  "Super Admin": ["branch:manage", "member:manage", "member:approve", "member:viewContact", "event:manage", "class:manage", "announcement:manage", "settings:manage", "event:register"],
  "Organization Admin": ["branch:manage", "member:viewContact", "member:approve", "event:manage", "announcement:manage", "settings:manage", "class:manage", "event:register"],
  "Branch Admin": ["member:manage", "member:approve", "member:viewContact", "event:manage", "announcement:manage", "class:manage", "event:register"],
  "Event Coordinator": ["event:manage", "event:register"],
  Member: ["event:register"],
  "Public Visitor": [],
};

interface RoleValue {
  role: Role;
  roleReady: boolean;
  setRole: (r: Role) => void;
  can: (c: Capability) => boolean;
  canAccess: (s: Section) => boolean;
  scopeBranchId: string | null;
  currentMemberId: string;
  homePath: string;
}

const RoleContext = createContext<RoleValue | null>(null);

export function homeFor(role: Role) {
  if (role === "Public Visitor") return "/login";
  if (role === "Member") return "/dashboard/me";
  return "/dashboard";
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>("Member");
  const [scopeBranchId, setScopeBranchId] = useState<string | null>(null);
  const [currentMemberId, setCurrentMemberId] = useState<string>("");
  const [roleReady, setRoleReady] = useState(false);

  const loadRole = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setRoleState("Super Admin");
      setScopeBranchId(null);
      setCurrentMemberId("");
      setRoleReady(true);
      return;
    }
    const supabase = createClient();
    const { data: userRes } = await supabase.auth.getUser();
    const user = userRes.user;
    if (!user) {
      // Auth temporarily bypassed — default to Super Admin preview
      setRoleState("Super Admin");
      setScopeBranchId(null);
      setCurrentMemberId("");
      setRoleReady(true);
      return;
    }

    const [{ data: roleRow }, { data: memberRow }] = await Promise.all([
      supabase.from("user_roles").select("role, branch_id").eq("user_id", user.id).maybeSingle(),
      supabase.from("members").select("id").eq("user_id", user.id).maybeSingle(),
    ]);

    const resolved = (roleRow?.role as Role | undefined) ?? "Member";
    setRoleState(ROLES.includes(resolved) ? resolved : "Member");
    setScopeBranchId(resolved === "Branch Admin" ? roleRow?.branch_id ?? null : null);
    setCurrentMemberId(memberRow?.id ?? "");
    setRoleReady(true);
  }, []);

  useEffect(() => {
    void loadRole();
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void loadRole();
    });
    return () => sub.subscription.unsubscribe();
  }, [loadRole]);

  const setRole = useCallback((r: Role) => {
    setRoleState(r);
  }, []);

  const value: RoleValue = {
    role,
    roleReady,
    setRole,
    can: (c) => CAPS[role].includes(c),
    canAccess: (s) => ACCESS[role].includes(s),
    scopeBranchId,
    currentMemberId,
    homePath: homeFor(role),
  };
  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used inside RoleProvider");
  return ctx;
}
