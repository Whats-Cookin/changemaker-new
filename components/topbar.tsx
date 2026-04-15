"use client";

import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SidebarNav } from "@/components/sidebar";
import { useState } from "react";

export function Topbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="flex h-14 items-center gap-4 border-b border-border bg-background px-4">
      <Button
        variant="ghost"
        size="icon-sm"
        className="md:hidden"
        onClick={() => setMobileOpen(true)}
      >
        <Menu className="size-5" />
        <span className="sr-only">Open menu</span>
      </Button>

      <div className="flex-1">
        <span className="text-sm font-medium text-muted-foreground md:hidden">
          Changemaker
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
          U
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          className="w-64 bg-sidebar p-0 text-sidebar-foreground"
        >
          <SheetHeader className="border-b border-sidebar-border px-4 py-4">
            <SheetTitle className="text-sidebar-foreground">
              Changemaker
            </SheetTitle>
          </SheetHeader>
          <div onClick={() => setMobileOpen(false)}>
            <SidebarNav />
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
