"use client";

import type { ReactNode } from "react";
import { DemoStoreProvider } from "@/lib/store";
import { RoleProvider } from "@/lib/roles";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <DemoStoreProvider>
      <RoleProvider>
        <TooltipProvider delayDuration={200}>
          {children}
          <Toaster position="top-right" />
        </TooltipProvider>
      </RoleProvider>
    </DemoStoreProvider>
  );
}
