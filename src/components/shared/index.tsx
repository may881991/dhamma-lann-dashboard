"use client";

import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import { Inbox, Lock } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRole, type Section } from "@/lib/roles";
import { useStore } from "@/lib/store";
import { avatarColor, cn, initials } from "@/lib/utils";

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M16 6c3 4 3 9 0 14-3-5-3-10 0-14Z" />
          <path d="M16 20c-4-1-8-4-9-9 4 0 8 3 9 9Zm0 0c4-1 8-4 9-9-4 0-8 3-9 9Z" />
          <path d="M6 24h20" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block font-serif text-base font-semibold">Dhamma Lann</span>
          <span className="block text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Connect</span>
        </span>
      )}
    </span>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="page-title">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function MemberAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <Avatar className={cn("h-9 w-9", className)}>
      <AvatarFallback className={cn("text-xs font-medium text-white", avatarColor(name))}>{initials(name)}</AvatarFallback>
    </Avatar>
  );
}

const statusStyles: Record<string, string> = {
  Active: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Approved: "bg-sky-50 text-sky-800 border-sky-200",
  Pending: "bg-amber-50 text-amber-800 border-amber-200",
  Inactive: "bg-stone-100 text-stone-600 border-stone-200",
  Forming: "bg-violet-50 text-violet-800 border-violet-200",
  Upcoming: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Completed: "bg-stone-100 text-stone-600 border-stone-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
  Published: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Draft: "bg-stone-100 text-stone-600 border-stone-200",
  Enrolling: "bg-amber-50 text-amber-800 border-amber-200",
  "In Progress": "bg-sky-50 text-sky-800 border-sky-200",
  Open: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Closed: "bg-stone-100 text-stone-600 border-stone-200",
  Full: "bg-red-50 text-red-700 border-red-200",
  Online: "bg-sky-50 text-sky-800 border-sky-200",
  "In-person": "bg-gold-soft text-amber-900 border-amber-200",
  Hybrid: "bg-sage-soft text-emerald-900 border-emerald-200",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <Badge variant="outline" className={cn("whitespace-nowrap font-medium", statusStyles[status], className)}>
      {status}
    </Badge>
  );
}

export function StatCard({ label, value, icon: Icon, hint, tone = "green" }: { label: string; value: ReactNode; icon: ComponentType<{ className?: string }>; hint?: string; tone?: "green" | "gold" | "sage" | "amber" }) {
  const tones = {
    green: "bg-primary/10 text-primary",
    gold: "bg-gold-soft text-amber-800",
    sage: "bg-sage-soft text-emerald-800",
    amber: "bg-amber-100 text-amber-800",
  };
  return (
    <Card className="animate-fade-up transition-shadow hover:shadow-md">
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1.5 font-serif text-3xl font-semibold">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", tones[tone])}>
          <Icon className="h-5 w-5" />
        </span>
      </CardContent>
    </Card>
  );
}

export function EmptyState({ title, description, action, icon: Icon = Inbox }: { title: string; description?: string; action?: ReactNode; icon?: ComponentType<{ className?: string }> }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card/50 px-6 py-14 text-center">
      <span className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-6 w-6" />
      </span>
      <p className="font-medium">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-9 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
      </div>
      <Skeleton className="h-80" />
    </div>
  );
}

/** Waits for store and role hydration and enforces route access. */
export function SectionGuard({ section, children }: { section: Section; children: ReactNode }) {
  const { ready } = useStore();
  const { canAccess, role, roleReady, homePath } = useRole();
  if (!ready || !roleReady) return <PageSkeleton />;
  if (!canAccess(section)) {
    return (
      <EmptyState
        icon={Lock}
        title="Not available for this role"
        description={`Your current account role ("${role}") does not have access to this section.`}
        action={<Button asChild><Link href={homePath}>Go to my home</Link></Button>}
      />
    );
  }
  return <>{children}</>;
}

export function DemoNotice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-lg border border-dashed border-amber-300 bg-gold-soft/60 px-3 py-2 text-xs text-amber-900", className)}>
      {children}
    </div>
  );
}
