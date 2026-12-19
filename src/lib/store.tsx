"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type {
  Admin, Announcement, Branch, CountryGroup, DhammaClass, DhammaEvent, EventRegistration, Member, Organization,
} from "@/types";

export interface AppData {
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

export type DemoData = AppData;

const emptyData: AppData = {
  organization: {
    id: "org-dhammalann",
    name: "Dhamma Lann",
    nameMy: "ဓမ္မလမ်း",
    tagline: "Walking the path of Dhamma together",
    founded: 2009,
    headquarters: "Yangon, Myanmar",
    email: "info@dhammalann.example",
    description: "",
  },
  countries: [
    { id: "mm", name: "Myanmar", flag: "🇲🇲", region: "Home country" },
    { id: "th", name: "Thailand", flag: "🇹🇭", region: "Regional group" },
    { id: "sg", name: "Singapore", flag: "🇸🇬", region: "International" },
    { id: "jp", name: "Japan", flag: "🇯🇵", region: "International" },
  ],
  branches: [],
  admins: [],
  members: [],
  events: [],
  registrations: [],
  classes: [],
  announcements: [],
};

type Collection = Exclude<keyof AppData, "organization">;
type Entity<K extends Collection> = AppData[K][number];

const TABLE_MAP: Record<Collection, string> = {
  countries: "countries",
  branches: "branches",
  admins: "admins",
  members: "members",
  events: "events",
  registrations: "event_registrations",
  classes: "dhamma_classes",
  announcements: "announcements",
};

/* ---------- Row <-> Domain mappers ---------- */

function toRow(collection: Collection, item: Record<string, unknown>, memberIds: Set<string>): Record<string, unknown> {
  switch (collection) {
    case "countries":
      return { id: item.id, name: item.name, flag: item.flag ?? "", region: item.region ?? "" };
    case "branches": {
      const coords = (item.coords as { x: number; y: number } | undefined) ?? { x: 50, y: 50 };
      return {
        id: item.id,
        name: item.name,
        country_id: item.countryId,
        city: item.city,
        address: item.address ?? "",
        timezone: item.timezone ?? "Asia/Yangon",
        established: item.established ?? 2026,
        status: item.status ?? "Active",
        description: item.description ?? "",
        coord_x: coords.x,
        coord_y: coords.y,
      };
    }
    case "admins":
      return { id: item.id, member_id: item.memberId, branch_id: item.branchId ?? null, title: item.title };
    case "members":
      return {
        id: item.id,
        name: item.name,
        gender: item.gender ?? "F",
        phone: item.phone ?? "",
        email: item.email ?? "",
        country_id: item.countryId,
        city: item.city ?? "",
        branch_id: item.branchId ? item.branchId : null,
        registered_at: item.registeredAt,
        status: item.status ?? "Pending",
        bio: item.bio ?? null,
      };
    case "events": {
      const orgId = typeof item.organizerId === "string" && memberIds.has(item.organizerId) ? item.organizerId : null;
      return {
        id: item.id,
        title: item.title,
        description: item.description ?? "",
        category: item.category,
        start_at: item.start,
        end_at: item.end,
        timezone: item.timezone ?? "Asia/Yangon",
        branch_id: item.branchId ?? null,
        venue: item.venue ?? "",
        format: item.format,
        meeting: item.meeting ?? null,
        organizer_id: orgId,
        registration: item.registration ?? "Open",
        capacity: item.capacity ?? 100,
        status: item.status ?? "Upcoming",
        is_public: item.isPublic ?? true,
      };
    }
    case "registrations":
      return {
        id: item.id,
        event_id: item.eventId,
        member_id: item.memberId,
        registered_at: item.registeredAt,
        attended: item.attended ?? null,
      };
    case "classes":
      return {
        id: item.id,
        name: item.name,
        instructor: item.instructor,
        description: item.description ?? "",
        branch_id: item.branchId ?? null,
        format: item.format,
        start_date: item.startDate,
        sessions: item.sessions ?? [],
        materials: item.materials ?? [],
        enrolled_ids: item.enrolledIds ?? [],
        capacity: item.capacity ?? 40,
        status: item.status ?? "Enrolling",
      };
    case "announcements":
      return {
        id: item.id,
        title: item.title,
        body: item.body,
        scope: item.scope,
        target_id: item.targetId ?? null,
        published_at: item.publishedAt,
        status: item.status ?? "Published",
        author: item.author ?? "Central Administration",
      };
  }
}

/* ---------- Reducer ---------- */

type Action =
  | { type: "hydrate"; data: AppData }
  | { type: "upsert"; collection: Collection; item: { id: string } }
  | { type: "remove"; collection: Collection; id: string }
  | { type: "organization"; data: Partial<Organization> };

function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case "hydrate":
      return action.data;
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

interface StoreValue {
  data: AppData;
  ready: boolean;
  upsert: <K extends Collection>(collection: K, item: Entity<K>) => void;
  remove: (collection: Collection, id: string) => void;
  updateOrganization: (data: Partial<Organization>) => void;
  refresh: () => Promise<void>;
  reset: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(reducer, emptyData);
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  const loadFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setAuthenticated(false);
      setReady(true);
      return;
    }
    const supabase = createClient();
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes.user) {
      setAuthenticated(false);
      // Still load public directory tables (countries & branches) for preview
      const [countryRes, branchRes] = await Promise.all([
        supabase.from("countries").select("*").order("name"),
        supabase.from("branches").select("*").order("created_at", { ascending: false }),
      ]);
      const publicBranches: Branch[] = (branchRes.data ?? []).map((b) => ({
        id: b.id,
        name: b.name,
        countryId: b.country_id,
        city: b.city,
        address: b.address,
        timezone: b.timezone,
        established: b.established,
        status: b.status,
        description: b.description,
        adminIds: [],
        coords: { x: Number(b.coord_x ?? 50), y: Number(b.coord_y ?? 50) },
      }));
      dispatch({
        type: "hydrate",
        data: {
          ...emptyData,
          countries: (countryRes.data ?? []).map((c) => ({ id: c.id, name: c.name, flag: c.flag, region: c.region })),
          branches: publicBranches,
        },
      });
      setReady(true);
      return;
    }
    setAuthenticated(true);

    const [orgRes, countryRes, branchRes, adminRes, memberRes, eventRes, regRes, classRes, annRes] = await Promise.all([
      supabase.from("organizations").select("*").limit(1).maybeSingle(),
      supabase.from("countries").select("*").order("name"),
      supabase.from("branches").select("*").order("created_at", { ascending: false }),
      supabase.from("admins").select("*"),
      supabase.from("members").select("*").order("created_at", { ascending: false }),
      supabase.from("events").select("*").order("start_at", { ascending: true }),
      supabase.from("event_registrations").select("*"),
      supabase.from("dhamma_classes").select("*").order("start_date", { ascending: false }),
      supabase.from("announcements").select("*").order("published_at", { ascending: false }),
    ]);

    const admins: Admin[] = (adminRes.data ?? []).map((a) => ({
      id: a.id,
      memberId: a.member_id,
      branchId: a.branch_id,
      title: a.title,
    }));

    const branches: Branch[] = (branchRes.data ?? []).map((b) => ({
      id: b.id,
      name: b.name,
      countryId: b.country_id,
      city: b.city,
      address: b.address,
      timezone: b.timezone,
      established: b.established,
      status: b.status,
      description: b.description,
      adminIds: admins.filter((a) => a.branchId === b.id).map((a) => a.id),
      coords: { x: Number(b.coord_x ?? 50), y: Number(b.coord_y ?? 50) },
    }));

    const members: Member[] = (memberRes.data ?? []).map((m) => ({
      id: m.id,
      userId: m.user_id ?? undefined,
      name: m.name,
      gender: m.gender,
      phone: m.phone,
      email: m.email,
      countryId: m.country_id,
      city: m.city,
      branchId: m.branch_id ?? "",
      registeredAt: m.registered_at,
      status: m.status,
      bio: m.bio ?? undefined,
    }));

    const stripTz = (iso: string) => iso.replace(/([+-]\d{2}:?\d{2}|Z)$/, "").replace(" ", "T");

    const events: DhammaEvent[] = (eventRes.data ?? []).map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      category: e.category,
      start: stripTz(e.start_at),
      end: stripTz(e.end_at),
      timezone: e.timezone,
      branchId: e.branch_id,
      venue: e.venue,
      format: e.format,
      meeting: e.meeting ?? undefined,
      organizerId: e.organizer_id ?? "",
      registration: e.registration,
      capacity: e.capacity,
      status: e.status,
      isPublic: e.is_public,
    }));

    const registrations: EventRegistration[] = (regRes.data ?? []).map((r) => ({
      id: r.id,
      eventId: r.event_id,
      memberId: r.member_id,
      registeredAt: r.registered_at,
      attended: r.attended ?? undefined,
    }));

    const classes: DhammaClass[] = (classRes.data ?? []).map((c) => ({
      id: c.id,
      name: c.name,
      instructor: c.instructor,
      description: c.description,
      branchId: c.branch_id,
      format: c.format,
      startDate: c.start_date,
      sessions: c.sessions ?? [],
      materials: c.materials ?? [],
      enrolledIds: c.enrolled_ids ?? [],
      capacity: c.capacity,
      status: c.status,
    }));

    const announcements: Announcement[] = (annRes.data ?? []).map((a) => ({
      id: a.id,
      title: a.title,
      body: a.body,
      scope: a.scope,
      targetId: a.target_id,
      publishedAt: a.published_at,
      status: a.status,
      author: a.author,
    }));

    const organization: Organization = orgRes.data
      ? {
          id: orgRes.data.id,
          name: orgRes.data.name,
          nameMy: orgRes.data.name_my,
          tagline: orgRes.data.tagline,
          founded: orgRes.data.founded,
          headquarters: orgRes.data.headquarters,
          email: orgRes.data.email,
          description: orgRes.data.description,
        }
      : emptyData.organization;

    dispatch({
      type: "hydrate",
      data: {
        organization,
        countries: (countryRes.data ?? []).map((c) => ({ id: c.id, name: c.name, flag: c.flag, region: c.region })),
        branches,
        admins,
        members,
        events,
        registrations,
        classes,
        announcements,
      },
    });
    setReady(true);
  }, []);

  useEffect(() => {
    void loadFromSupabase();
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void loadFromSupabase();
    });
    return () => sub.subscription.unsubscribe();
  }, [loadFromSupabase]);

  const upsert = useCallback(
    <K extends Collection>(collection: K, item: Entity<K>) => {
      dispatch({ type: "upsert", collection, item });
      if (!authenticated) {
        toast.info("Not signed in to Supabase", { description: "Sign in at /login as Super Admin so changes are saved to Supabase." });
        return;
      }
      const supabase = createClient();
      const memberIds = new Set(data.members.map((m) => m.id));
      const row = toRow(collection, item as unknown as Record<string, unknown>, memberIds);
      void supabase
        .from(TABLE_MAP[collection])
        .upsert(row)
        .then(({ error }) => {
          if (error) {
            toast.error("Failed to save to Supabase", { description: error.message });
            void loadFromSupabase();
          }
        });
    },
    [authenticated, data.members, loadFromSupabase],
  );

  const remove = useCallback(
    (collection: Collection, id: string) => {
      dispatch({ type: "remove", collection, id });
      if (!authenticated) {
        toast.info("Not signed in to Supabase", { description: "Sign in at /login as Super Admin so changes are saved to Supabase." });
        return;
      }
      const supabase = createClient();
      void supabase
        .from(TABLE_MAP[collection])
        .delete()
        .eq("id", id)
        .then(({ error }) => {
          if (error) {
            toast.error("Failed to delete from Supabase", { description: error.message });
            void loadFromSupabase();
          }
        });
    },
    [authenticated, loadFromSupabase],
  );

  const updateOrganization = useCallback(
    (patch: Partial<Organization>) => {
      dispatch({ type: "organization", data: patch });
      if (!authenticated) {
        toast.info("Not signed in to Supabase", { description: "Sign in at /login as Super Admin so changes are saved to Supabase." });
        return;
      }
      const supabase = createClient();
      const merged = { ...data.organization, ...patch };
      void supabase
        .from("organizations")
        .upsert({
          id: merged.id,
          name: merged.name,
          name_my: merged.nameMy,
          tagline: merged.tagline,
          founded: merged.founded,
          headquarters: merged.headquarters,
          email: merged.email,
          description: merged.description,
          updated_at: new Date().toISOString(),
        })
        .then(({ error }) => {
          if (error) {
            toast.error("Failed to update organization", { description: error.message });
            void loadFromSupabase();
          }
        });
    },
    [authenticated, data.organization, loadFromSupabase],
  );

  const reset = useCallback(() => {
    void loadFromSupabase();
  }, [loadFromSupabase]);

  const value = useMemo(
    () => ({ data, ready, upsert, remove, updateOrganization, refresh: loadFromSupabase, reset }),
    [data, ready, upsert, remove, updateOrganization, loadFromSupabase, reset],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside DemoStoreProvider");
  return ctx;
}
