"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BarChart3, Bell, BookOpen, Building2, CalendarDays, Globe, LayoutDashboard, LogOut, Megaphone, Menu, Network,
  Search, Settings, UserRound, Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Logo, MemberAvatar } from "@/components/shared";
import { RoleSwitcher } from "@/components/layout/role-switcher";
import { useRole, type Section } from "@/lib/roles";
import { createClient } from "@/lib/supabase/client";
import { useLookups, useScoped } from "@/hooks/use-data";
import { cn, formatDate } from "@/lib/utils";
import { toast } from "sonner";

export interface AuthUserInfo {
  email?: string;
  fullName?: string;
}

const NAV: { section: Section; href: string; label: string; icon: typeof LayoutDashboard }[] = [
  { section: "dashboard", href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { section: "me", href: "/dashboard/me", label: "My Portal", icon: UserRound },
  { section: "organization", href: "/dashboard/organization", label: "Organization Structure", icon: Network },
  { section: "branches", href: "/dashboard/branches", label: "Branches", icon: Building2 },
  { section: "members", href: "/dashboard/members", label: "Members", icon: Users },
  { section: "events", href: "/dashboard/events", label: "Events", icon: CalendarDays },
  { section: "classes", href: "/dashboard/classes", label: "Dhamma Classes", icon: BookOpen },
  { section: "announcements", href: "/dashboard/announcements", label: "Announcements", icon: Megaphone },
  { section: "reports", href: "/dashboard/reports", label: "Reports", icon: BarChart3 },
  { section: "settings", href: "/dashboard/settings", label: "Settings", icon: Settings },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { canAccess } = useRole();
  return (
    <nav aria-label="Main" className="space-y-0.5">
      {NAV.filter((n) => canAccess(n.section)).map(({ href, label, icon: Icon }) => {
        const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              active ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground/75 hover:bg-secondary hover:text-foreground",
            )}
          >
            <Icon className={cn("h-4 w-4", !active && "text-muted-foreground group-hover:text-primary")} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const { role, scopeBranchId } = useRole();
  const { branchName } = useLookups();
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Link href="/dashboard" onClick={onNavigate} className="px-2 pt-1"><Logo /></Link>
      <div className="rounded-xl border bg-card p-3 text-xs">
        <p className="text-muted-foreground">Viewing scope</p>
        <p className="mt-0.5 font-medium">{scopeBranchId ? branchName(scopeBranchId) : role === "Member" ? "My membership" : "Entire organization"}</p>
      </div>
      <div className="flex-1 overflow-y-auto"><NavLinks onNavigate={onNavigate} /></div>
      <Link href="/" onClick={onNavigate} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary">
        <Globe className="h-4 w-4" /> View public website
      </Link>
    </div>
  );
}

function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const scoped = useScoped();
  const { canAccess } = useRole();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const go = (href: string) => { setOpen(false); router.push(href); };
  return (
    <>
      <button
        id="global-search"
        onClick={() => setOpen(true)}
        className="flex h-9 w-full max-w-sm items-center gap-2 rounded-lg border bg-card px-3 text-sm text-muted-foreground transition hover:border-primary/40"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Search branches, members, events…</span>
        <kbd className="hidden rounded border bg-muted px-1.5 text-[10px] sm:inline">⌘K</kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type to search…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {canAccess("branches") && (
            <CommandGroup heading="Branches">
              {scoped.branches.map((b) => (
                <CommandItem key={b.id} value={`branch ${b.name} ${b.city}`} onSelect={() => go(`/dashboard/branches/${b.id}`)}>
                  <Building2 className="mr-2 h-4 w-4" /> {b.name} <span className="ml-auto text-xs text-muted-foreground">{b.city}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {canAccess("members") && (
            <CommandGroup heading="Members">
              {scoped.members.slice(0, 80).map((m) => (
                <CommandItem key={m.id} value={`member ${m.name} ${m.city}`} onSelect={() => go(`/dashboard/members/${m.id}`)}>
                  <Users className="mr-2 h-4 w-4" /> {m.name}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {canAccess("events") && (
            <CommandGroup heading="Events">
              {scoped.events.map((e) => (
                <CommandItem key={e.id} value={`event ${e.title}`} onSelect={() => go(`/dashboard/events/${e.id}`)}>
                  <CalendarDays className="mr-2 h-4 w-4" /> {e.title}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}

function Notifications() {
  const scoped = useScoped();
  const { can } = useRole();
  const pending = scoped.members.filter((m) => m.status === "Pending");
  const recent = scoped.announcements.filter((a) => a.status === "Published").slice(0, 3);
  const count = (can("member:approve") ? pending.length : 0) + recent.length;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button id="notifications" variant="ghost" size="icon" className="relative" aria-label={`${count} notifications`}>
          <Bell className="h-5 w-5" />
          {count > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-white">{count}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <p className="border-b px-4 py-3 text-sm font-medium">Notifications</p>
        <div className="max-h-80 divide-y overflow-y-auto">
          {can("member:approve") && pending.length > 0 && (
            <Link href="/dashboard/members?status=Pending" className="block px-4 py-3 text-sm hover:bg-secondary">
              <p className="font-medium text-amber-800">{pending.length} registrations awaiting approval</p>
              <p className="text-xs text-muted-foreground">Review new member requests</p>
            </Link>
          )}
          {recent.map((a) => (
            <Link key={a.id} href="/dashboard/announcements" className="block px-4 py-3 text-sm hover:bg-secondary">
              <p className="line-clamp-1 font-medium">{a.title}</p>
              <p className="text-xs text-muted-foreground">{formatDate(a.publishedAt)}</p>
            </Link>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ProfileMenu({ authUser }: { authUser?: AuthUserInfo }) {
  const { role, currentMemberId } = useRole();
  const { memberById } = useLookups();
  const router = useRouter();
  const me = memberById.get(currentMemberId);
  const displayName = authUser?.fullName || authUser?.email || me?.name || "User";

  const handleSignOut = async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Failed to sign out", { description: error.message });
      return;
    }
    toast.success("Signed out");
    router.push("/login");
    router.refresh();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button id="profile-menu" className="flex items-center gap-2 rounded-full p-0.5 pr-2 hover:bg-secondary" aria-label="Profile menu">
          <MemberAvatar name={displayName} className="h-8 w-8" />
          <span className="hidden text-left text-xs leading-tight xl:block">
            <span className="block max-w-[10rem] truncate font-medium">{displayName}</span>
            <span className="text-muted-foreground">{role}</span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>
          <p className="truncate">{displayName}</p>
          {authUser?.email && authUser?.fullName && <p className="truncate text-xs font-normal text-muted-foreground">{authUser.email}</p>}
          <p className="text-xs font-normal text-muted-foreground">Preview role: {role}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push(role === "Member" ? "/dashboard/me" : `/dashboard/members/${currentMemberId}`)}>
          <UserRound className="mr-2 h-4 w-4" /> My profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/")}><Globe className="mr-2 h-4 w-4" /> Public website</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem id="sign-out-button" onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DashboardShell({ children, authUser }: { children: ReactNode; authUser?: AuthUserInfo }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="lotus-bg flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r bg-background/80 backdrop-blur lg:block">
        <SidebarBody />
      </aside>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarBody onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur md:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
            <Menu className="h-5 w-5" />
          </Button>
          <Link href="/dashboard" className="lg:hidden"><Logo compact /></Link>
          <span className="hidden font-serif text-sm text-muted-foreground xl:block">Dhamma Lann · ဓမ္မလမ်း</span>
          <div className="hidden flex-1 justify-center md:flex"><GlobalSearch /></div>
          <div className="ml-auto flex items-center gap-1.5">
            <RoleSwitcher />
            <Notifications />
            <ProfileMenu authUser={authUser} />
          </div>
        </header>
        <div className="border-b border-dashed border-amber-200 bg-gold-soft/50 px-4 py-1.5 text-center text-[11px] text-amber-900 md:px-6">
          Prototype · All data is fictional demo data stored in your browser. Role permissions are simulated on the frontend only.
        </div>
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6 md:py-8">{children}</main>
      </div>
    </div>
  );
}
