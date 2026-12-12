"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Role } from "@/types";
import { DEMO_BRANCH_ID, DEMO_MEMBER_ID } from "@/data/members";

/**
 * FRONTEND-ONLY demo permissions. These checks only shape navigation and UI;
 * they are NOT security. Real enforcement must live in the backend.
 */

export const ROLES: Role[] = ["Super Admin", "Organization Admin", "Branch Admin", "Event Coordinator", "Member", "Public Visitor"];

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  "Super Admin": "Full access to every branch, member, event, report and setting.",
  "Organization Admin": "Manages organization info, branches, org-wide events and announcements.",
  "Branch Admin": "Manages the Yangon Branch: members, events, announcements, reports.",
  "Event Coordinator": "Manages assigned events, registrations and attendance.",
  Member: "Views own profile, events, enrolled classes and announcements.",
  "Public Visitor": "Browses the public website only.",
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
  setRole: (r: Role) => void;
  can: (c: Capability) => boolean;
  canAccess: (s: Section) => boolean;
  /** Branch scope for Branch Admin; null = all branches */
  scopeBranchId: string | null;
  currentMemberId: string;
  homePath: string;
}

const RoleContext = createContext<RoleValue | null>(null);
const KEY = "dhamma-lann-connect:role";

export function homeFor(role: Role) {
  if (role === "Public Visitor") return "/";
  if (role === "Member") return "/dashboard/me";
  return "/dashboard";
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>("Super Admin");
  useEffect(() => {
    const saved = localStorage.getItem(KEY) as Role | null;
    if (saved && ROLES.includes(saved)) setRoleState(saved);
  }, []);
  const setRole = (r: Role) => {
    setRoleState(r);
    localStorage.setItem(KEY, r);
  };
  const value: RoleValue = {
    role,
    setRole,
    can: (c) => CAPS[role].includes(c),
    canAccess: (s) => ACCESS[role].includes(s),
    scopeBranchId: role === "Branch Admin" ? DEMO_BRANCH_ID : null,
    currentMemberId: role === "Branch Admin" ? "m-002" : role === "Event Coordinator" ? "m-004" : role === "Member" ? DEMO_MEMBER_ID : "m-001",
    homePath: homeFor(role),
  };
  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used inside RoleProvider");
  return ctx;
}
