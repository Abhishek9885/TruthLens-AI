"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Shield,
  LayoutDashboard,
  FilePlus2,
  Clock,
  CheckCircle2,
  AlertTriangle,
  X,
  ShieldCheck,
  Home,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { Profile } from "@/types/database";

const navigation = [
  { name: "Overview", href: "/dashboard", statusParam: null, icon: LayoutDashboard },
  { name: "Submit Content", href: "/dashboard/submit", statusParam: "__submit__", icon: FilePlus2 },
  { name: "Pending Review", href: "/dashboard?status=pending", statusParam: "pending", icon: Clock },
  { name: "Approved Reports", href: "/dashboard?status=approved", statusParam: "approved", icon: CheckCircle2 },
  { name: "Flagged & Rejected", href: "/dashboard?status=flagged", statusParam: "flagged", icon: AlertTriangle },
];

interface DashboardSidebarProps {
  open: boolean;
  onClose: () => void;
}

export function DashboardSidebar({ open, onClose }: DashboardSidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentStatus = searchParams.get("status");
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.profile) {
          setProfile(data.profile as Profile);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const isNavItemActive = (item: (typeof navigation)[number]) => {
    if (item.statusParam === "__submit__") {
      return pathname === "/dashboard/submit";
    }
    if (pathname !== "/dashboard") return false;
    if (item.statusParam === null) {
      return !currentStatus || currentStatus === "all";
    }
    return currentStatus === item.statusParam;
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-blue-accent/15 border border-blue-accent/30">
            <Shield className="h-4.5 w-4.5 text-blue-glow" />
          </div>
          <span className="text-lg font-bold text-foreground tracking-tight">
            TruthLens<span className="text-blue-accent"> AI</span>
          </span>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onClose}
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <Separator className="bg-border/50" />

      {/* Primary nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-1.5 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
          Verification Workspace
        </div>
        {navigation.map((item) => {
          const isActive = isNavItemActive(item);
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                isActive
                  ? "bg-blue-accent/15 text-blue-glow border border-blue-accent/30 shadow-sm shadow-blue-accent/10"
                  : "text-muted-foreground hover:text-foreground hover:bg-navy-800/70 border border-transparent"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Secondary nav */}
      <div className="px-3 pb-4 space-y-2">
        {/* Admin Navigation Section */}
        {profile?.role === "admin" && (
          <div className="pt-2">
            <div className="px-3 pb-1.5 text-[10px] font-mono uppercase tracking-wider text-purple-700 dark:text-purple-400">
              Admin Governance
            </div>
            <Link
              href="/admin"
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all border",
                pathname.startsWith("/admin")
                  ? "bg-purple-500/20 text-purple-900 dark:text-purple-200 border-purple-500/40"
                  : "text-purple-700 dark:text-purple-300/85 hover:text-purple-900 dark:hover:text-purple-200 hover:bg-purple-500/10 border-purple-500/25"
              )}
            >
              <ShieldCheck className="h-4 w-4 text-purple-700 dark:text-purple-400 shrink-0" />
              <span>Admin Review Console</span>
            </Link>
          </div>
        )}

        <Separator className="bg-border/50" />

        <Link
          href="/"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-navy-800/70 transition-colors"
        >
          <Home className="h-4 w-4 shrink-0" />
          <span>Public Home</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Mobile slide-over */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-navy-900 border-r border-border/50 transform transition-transform duration-200 lg:hidden",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 bg-navy-900/95 backdrop-blur-md border-r border-border/50">
        {sidebarContent}
      </aside>
    </>
  );
}
