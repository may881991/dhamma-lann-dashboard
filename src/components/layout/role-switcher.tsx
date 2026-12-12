"use client";

import { useRouter } from "next/navigation";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROLES, ROLE_DESCRIPTIONS, homeFor, useRole } from "@/lib/roles";
import type { Role } from "@/types";

export function RoleSwitcher({ compact }: { compact?: boolean }) {
  const { role, setRole } = useRole();
  const router = useRouter();
  const change = (r: string) => {
    setRole(r as Role);
    toast.success(`Now previewing as ${r}`, { description: "Demo role switch — not real authentication." });
    router.push(homeFor(r as Role));
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button id="role-switcher" variant="outline" size="sm" className="gap-2 border-gold/50 bg-gold-soft/60 text-amber-950 hover:bg-gold-soft">
          <ShieldCheck className="h-4 w-4" />
          {!compact && <span className="hidden text-xs text-amber-800/80 lg:inline">Demo role:</span>}
          <span className="max-w-[9rem] truncate font-medium">{role}</span>
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
          Preview the platform as… <br />
          <span className="text-amber-700">Frontend-only demo — not real security.</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={role} onValueChange={change}>
          {ROLES.map((r) => (
            <DropdownMenuRadioItem key={r} value={r} className="items-start py-2">
              <div>
                <p className="font-medium">{r}</p>
                <p className="text-xs text-muted-foreground">{ROLE_DESCRIPTIONS[r]}</p>
              </div>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
