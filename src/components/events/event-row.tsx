"use client";

import Link from "next/link";
import { Globe2, MapPin, Users } from "lucide-react";
import { StatusBadge } from "@/components/shared";
import { useLookups } from "@/hooks/use-data";
import { formatDate, formatTime } from "@/lib/utils";
import type { Announcement, DhammaEvent } from "@/types";

export function EventRow({ event, href }: { event: DhammaEvent; href?: string }) {
  const { branchName, registrationsOf } = useLookups();
  const count = registrationsOf(event.id).length;
  return (
    <Link href={href ?? `/dashboard/events/${event.id}`} className="flex items-center gap-4 rounded-xl border bg-card p-3 transition hover:border-primary/40 hover:shadow-sm">
      <div className="grid w-14 shrink-0 place-items-center rounded-lg bg-primary/10 py-2 text-primary">
        <span className="text-[10px] font-medium uppercase">{formatDate(event.start, { month: "short" })}</span>
        <span className="font-serif text-xl font-semibold leading-none">{formatDate(event.start, { day: "numeric" })}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className={`truncate font-medium ${event.status === "Cancelled" ? "line-through opacity-60" : ""}`}>{event.title}</p>
          <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px]">{event.category}</span>
        </div>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
          <span>{formatTime(event.start)} ({event.timezone.split("/")[1]})</span>
          <span className="flex items-center gap-1">{event.format === "Online" ? <Globe2 className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}{event.venue}</span>
          <span>{branchName(event.branchId)}</span>
          <span className="flex items-center gap-1"><Users className="h-3 w-3" />{count}/{event.capacity}</span>
        </p>
      </div>
      <div className="hidden flex-col items-end gap-1 sm:flex">
        <StatusBadge status={event.status} />
        <StatusBadge status={event.format} />
      </div>
    </Link>
  );
}

export function AnnouncementItem({ a, actions }: { a: Announcement; actions?: React.ReactNode }) {
  const { branchName, countryById } = useLookups();
  const target = a.scope === "Organization" ? "Everyone" : a.scope === "Country" ? `${countryById.get(a.targetId!)?.flag ?? ""} ${countryById.get(a.targetId!)?.name ?? ""}` : branchName(a.targetId);
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-medium">{a.title}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{formatDate(a.publishedAt)} · {a.author} · <span className="text-foreground/80">{a.scope}: {target}</span></p>
        </div>
        <div className="flex items-center gap-2"><StatusBadge status={a.status} />{actions}</div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{a.body}</p>
    </div>
  );
}
