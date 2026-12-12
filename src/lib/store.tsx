"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { admins as seedAdmins, branches as seedBranches } from "@/data/branches";
import { announcements as seedAnnouncements } from "@/data/announcements";
import { classes as seedClasses } from "@/data/classes";
import { events as seedEvents, registrations as seedRegistrations } from "@/data/events";
import { members as seedMembers } from "@/data/members";
import { countries as seedCountries, organization as seedOrganization } from "@/data/organization";
import type { Admin, Announcement, Branch, CountryGroup, DhammaClass, DhammaEvent, EventRegistration, Member, Organization } from "@/types";

/**
 * Client-side mock data store.
 * Each action maps 1:1 to a future REST call (see lib/api.ts) so this can be
 * replaced by a NestJS backend without touching UI components.
 */

export interface DemoData {
  organization: Organization;
  countries: CountryGroup[];
  branches: Branch[];
  admins: Admin[];
  members: Member[];
  events: DhammaEvent[];
  registrations: EventRegistration[];
  classes: DhammaClass[];
  announcements: Announcement[];
}

const seed: DemoData = {
  organization: seedOrganization,
  countries: seedCountries,
  branches: seedBranches,
  admins: seedAdmins,
  members: seedMembers,
  events: seedEvents,
  registrations: seedRegistrations,
  classes: seedClasses,
  announcements: seedAnnouncements,
};

type Collection = Exclude<keyof DemoData, "organization">;
type Entity<K extends Collection> = DemoData[K][number];

export type Action =
  | { type: "hydrate"; data: DemoData }
  | { type: "reset" }
  | { type: "upsert"; collection: Collection; item: { id: string } }
  | { type: "remove"; collection: Collection; id: string }
  | { type: "organization"; data: Partial<Organization> };

function reducer(state: DemoData, action: Action): DemoData {
  switch (action.type) {
    case "hydrate":
      return action.data;
    case "reset":
      return seed;
    case "organization":
      return { ...state, organization: { ...state.organization, ...action.data } };
    case "upsert": {
      const list = state[action.collection] as { id: string }[];
      const exists = list.some((x) => x.id === action.item.id);
      const next = exists ? list.map((x) => (x.id === action.item.id ? { ...x, ...action.item } : x)) : [action.item, ...list];
      return { ...state, [action.collection]: next };
    }
    case "remove": {
      const list = state[action.collection] as { id: string }[];
      return { ...state, [action.collection]: list.filter((x) => x.id !== action.id) };
    }
  }
}

const STORAGE_KEY = "dhamma-lann-connect:data:v1";

interface StoreValue {
  data: DemoData;
  ready: boolean;
  upsert: <K extends Collection>(collection: K, item: Entity<K>) => void;
  remove: (collection: Collection, id: string) => void;
  updateOrganization: (data: Partial<Organization>) => void;
  reset: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(reducer, seed);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "hydrate", data: { ...seed, ...JSON.parse(raw) } });
    } catch {
      /* ignore corrupt storage */
    }
    // brief delay so loading skeletons are visible in the demo
    const t = setTimeout(() => setReady(true), 250);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, ready]);

  const upsert = useCallback(<K extends Collection>(collection: K, item: Entity<K>) => dispatch({ type: "upsert", collection, item }), []);
  const remove = useCallback((collection: Collection, id: string) => dispatch({ type: "remove", collection, id }), []);
  const updateOrganization = useCallback((d: Partial<Organization>) => dispatch({ type: "organization", data: d }), []);
  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    dispatch({ type: "reset" });
  }, []);

  const value = useMemo(() => ({ data, ready, upsert, remove, updateOrganization, reset }), [data, ready, upsert, remove, updateOrganization, reset]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside DemoStoreProvider");
  return ctx;
}
