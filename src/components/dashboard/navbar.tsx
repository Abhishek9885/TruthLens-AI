"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Menu, Bell, Search, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { createClient } from "@/lib/supabase/client";
import type { Profile, Submission } from "@/types/database";

interface DashboardNavbarProps {
  onMenuClick: () => void;
}

export function DashboardNavbar({ onMenuClick }: DashboardNavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recentSubmissions, setRecentSubmissions] = useState<Submission[]>([]);
  const [draftSearch, setDraftSearch] = useState<string | null>(null);
  const searchValue = draftSearch ?? searchParams.get("q") ?? "";

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/auth/me").then((res) => (res.ok ? res.json() : null)),
      fetch("/api/submissions").then((res) => (res.ok ? res.json() : null)),
    ])
      .then(([meData, subData]) => {
        if (!active) return;
        if (meData?.profile) {
          setProfile(meData.profile as Profile);
        }
        if (Array.isArray(subData?.submissions)) {
          setRecentSubmissions((subData.submissions as Submission[]).slice(0, 4));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const initials = profile?.full_name
    ? profile.full_name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : profile?.email?.[0]?.toUpperCase() ?? "U";

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(
      pathname === "/dashboard" ? searchParams.toString() : ""
    );
    if (searchValue.trim()) {
      params.set("q", searchValue.trim());
    } else {
      params.delete("q");
    }
    const qs = params.toString();
    setDraftSearch(null);
    router.push(qs ? `/dashboard?${qs}` : "/dashboard");
  };

  const pendingNotifications = recentSubmissions.filter((s) =>
    ["approved", "flagged", "needs_evidence", "rejected"].includes(s.status)
  );

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border/50 bg-navy-950/80 backdrop-blur-xl">
      <div className="flex items-center justify-between h-full px-4 sm:px-6 gap-3">
        {/* Left: menu button + search */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden shrink-0"
            onClick={onMenuClick}
          >
            <Menu className="h-5 w-5" />
          </Button>

          <form
            onSubmit={handleSearchSubmit}
            className="hidden sm:flex relative max-w-sm flex-1"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchValue}
              onChange={(e) => setDraftSearch(e.target.value)}
              placeholder="Search submissions & press Enter…"
              className="pl-10 bg-navy-900/80 border-border/60 h-9 text-sm focus-visible:border-blue-accent"
            />
          </form>
        </div>

        {/* Right: theme toggle + role badge + notifications + profile */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />

          {profile && (
            <Badge
              variant="outline"
              className="hidden sm:inline-flex border-blue-accent/30 bg-blue-accent/10 text-blue-glow text-[11px] font-mono uppercase"
            >
              {profile.role}
            </Badge>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Recent submission updates"
              className="relative flex items-center justify-center rounded-lg h-9 w-9 hover:bg-muted transition-colors cursor-pointer outline-none"
            >
              <Bell className="h-4.5 w-4.5 text-muted-foreground hover:text-foreground" />
              {pendingNotifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-accent" />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-xs font-semibold">
                  Recent Submission Updates
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {recentSubmissions.length === 0 ? (
                  <div className="px-3 py-4 text-xs text-muted-foreground text-center">
                    No submissions recorded yet.
                  </div>
                ) : (
                  recentSubmissions.map((item) => (
                    <DropdownMenuItem
                      key={item.id}
                      onClick={() => router.push(`/analyze/${item.id}`)}
                      className="flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">
                          {item.title || item.source_url || "Submission"}
                        </p>
                        <p className="text-[10px] text-muted-foreground capitalize">
                          Status: {item.status.replace(/_/g, " ")}
                        </p>
                      </div>
                      <ExternalLink className="h-3 w-3 shrink-0 text-muted-foreground" />
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Account menu"
              className="flex items-center justify-center rounded-full h-9 w-9 hover:bg-muted transition-colors cursor-pointer outline-none"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-blue-accent/20 text-blue-glow text-sm font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {profile?.full_name || "Authenticated User"}
                    </p>
                    {profile?.email && (
                      <p className="text-xs leading-none text-muted-foreground truncate">
                        {profile.email}
                      </p>
                    )}
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/dashboard/submit")}>
                Submit Content
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/dashboard")}>
                Dashboard
              </DropdownMenuItem>
              {profile?.role === "admin" && (
                <DropdownMenuItem onClick={() => router.push("/admin")}>
                  Admin Review Console
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
