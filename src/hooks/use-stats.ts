"use client";

import { useMemo } from "react";
import type { DemoData } from "@/lib/store";

/** Aggregations shared by Dashboard and Reports. */
export function useStats(data: Pick<DemoData, "members" | "branches" | "countries" | "events" | "registrations">) {
  return useMemo(() => {
    const byCountry = data.countries
      .map((c) => ({ name: c.name, value: data.members.filter((m) => m.countryId === c.id).length }))
      .filter((x) => x.value > 0);
    const byBranch = data.branches
      .map((b) => ({ name: b.name.replace(/ (Branch|Community)$/, ""), id: b.id, members: data.members.filter((m) => m.branchId === b.id).length }))
      .filter((x) => x.members > 0);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const registrations2026 = months.map((month, i) => ({
      month,
      registrations: data.members.filter((m) => m.registeredAt.startsWith(`2026-${String(i + 1).padStart(2, "0")}`)).length,
    }));
    let running = data.members.filter((m) => m.registeredAt < "2026-01-01").length;
    const growth = registrations2026.map((r) => ({ month: r.month, members: (running += r.registrations) }));
    const statusSplit = (["Active", "Approved", "Pending", "Inactive"] as const).map((s) => ({ name: s, value: data.members.filter((m) => m.status === s).length }));
    const branchActivity = data.branches.map((b) => {
      const evs = data.events.filter((e) => e.branchId === b.id);
      return {
        name: b.name.replace(/ (Branch|Community)$/, ""),
        events: evs.length,
        registrations: data.registrations.filter((r) => evs.some((e) => e.id === r.eventId)).length,
        members: data.members.filter((m) => m.branchId === b.id && m.status === "Active").length,
      };
    });
    const eventParticipation = data.events
      .filter((e) => e.status !== "Cancelled")
      .map((e) => ({ name: e.title.length > 22 ? `${e.title.slice(0, 22)}…` : e.title, participants: data.registrations.filter((r) => r.eventId === e.id).length }))
      .sort((a, b) => b.participants - a.participants)
      .slice(0, 8);
    return { byCountry, byBranch, registrations2026, growth, statusSplit, branchActivity, eventParticipation };
  }, [data]);
}
