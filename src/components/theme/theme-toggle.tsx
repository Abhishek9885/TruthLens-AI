"use client";

import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "truthlens-theme";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

/**
 * Accessible Light/Dark theme switcher.
 * Uses CSS `dark:` variants for icons so SSR and client hydration never mismatch,
 * and updates `colorScheme` + `localStorage` for native controls and persistence.
 */
export function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const handleToggle = () => {
    const root = document.documentElement;
    const isCurrentlyDark = root.classList.contains("dark");
    const nextTheme = isCurrentlyDark ? "light" : "dark";

    if (nextTheme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.style.colorScheme = nextTheme;

    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size={showLabel ? "sm" : "icon"}
      onClick={handleToggle}
      aria-label="Toggle light and dark theme"
      title="Switch between Light and Dark mode"
      className={cn(
        "border-border/70 bg-navy-900/70 hover:bg-navy-800 text-foreground transition-colors cursor-pointer shrink-0",
        showLabel ? "gap-1.5 h-8 px-2.5 text-xs" : "h-9 w-9",
        className
      )}
    >
      {/* Show Sun when Dark mode is active (click to switch to Light) */}
      <Sun className="hidden dark:block h-4 w-4 text-amber-400" />
      {/* Show Moon when Light mode is active (click to switch to Dark) */}
      <Moon className="block dark:hidden h-4 w-4 text-blue-accent" />
      {showLabel && (
        <>
          <span className="hidden dark:inline">Light</span>
          <span className="inline dark:hidden">Dark</span>
        </>
      )}
    </Button>
  );
}
