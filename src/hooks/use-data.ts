"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { useRole } from "@/lib/roles";
import { TODAY } from "@/lib/utils";
import type { Branch, Member } from "@/types";

/**
 * Derived selectors over the demo store. When a real API is added,
 * these hooks become the integration point (e.g. swap for React Query).
 */
export function useLookups() {
  const { data } = useStore();
  return useMemo(() => {
    const branchById = new Map(data.branches.map((b) => [b.id, b]));
    const countryById = new Map(data.countries.map((c) => [c.id, c]));
    const memberById = new Map(data.members.map((m) => [m.id, m]));
    const membersByBranch = new Map<string, Member[]>();
    for (const m of data.members) {
      const arr = membersByBranch.get(m.branchId) ?? [];
      arr.push(m);
      membersByBranch.set(m.branchId, arr);
    }
    const adminsOf = (b: Branch) =>
      data.admins.filter((a) => a.branchId === b.id).map((a) => ({ ...a, member: memberById.get(a.memberId) })).filter((a) => a.member);
    const primaryAdmin = (b: Branch) => adminsOf(b).find((a) => a.title === "Branch Admin") ?? adminsOf(b)[0];
    const activeEventsOf = (branchId: string) => data.events.filter((e) => e.branchId === branchId && e.status === "Upcoming").length;
    const registrationsOf = (eventId: string) => data.registrations.filter((r) => r.eventId === eventId);
    const branchName = (id: string | null) => (id ? branchById.get(id)?.name ?? "Unknown" : "Central Organization");
    return { branchById, countryById, memberById, membersByBranch, adminsOf, primaryAdmin, activeEventsOf, registrationsOf, branchName };
  }, [data]);
}

/** Applies the Branch Admin scope to collections. */
export function useScoped() {
  const { data } = useStore();
  const { scopeBranchId } = useRole();
  return useMemo(() => {
    if (!scopeBranchId) return data;
    const branch = data.branches.find((b) => b.id === scopeBranchId);
    return {
      ...data,
      members: data.members.filter((m) => m.branchId === scopeBranchId),
      events: data.events.filter((e) => e.branchId === scopeBranchId || e.branchId === null),
      classes: data.classes.filter((c) => c.branchId === scopeBranchId || c.branchId === null),
      announcements: data.announcements.filter(
        (a) => a.scope === "Organization" || a.targetId === scopeBranchId || a.targetId === branch?.countryId,
      ),
    };
  }, [data, scopeBranchId]);
}

export function isUpcoming(iso: string) {
  return iso.slice(0, 10) >= TODAY;
}
