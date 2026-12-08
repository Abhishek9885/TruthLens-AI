import { type LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { SpotlightCard } from "@/components/ui/spotlight-card";

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  subtitle?: string;
  icon: LucideIcon;
  accentColor?: "blue" | "success" | "danger" | "warning" | "purple";
}

const accentStyles: Record<
  NonNullable<StatsCardProps["accentColor"]>,
  { iconBox: string; ring: string }
> = {
  blue: {
    iconBox: "bg-blue-accent/15 text-blue-glow border-blue-accent/25",
    ring: "hover:border-blue-accent/40",
  },
  success: {
    iconBox: "bg-success/15 text-success border-success/25",
    ring: "hover:border-success/40",
  },
  danger: {
    iconBox: "bg-danger/15 text-danger border-danger/25",
    ring: "hover:border-danger/40",
  },
  warning: {
    iconBox: "bg-warning/15 text-warning border-warning/25",
    ring: "hover:border-warning/40",
  },
  purple: {
    iconBox: "bg-purple-500/15 text-purple-300 border-purple-500/25",
    ring: "hover:border-purple-500/40",
  },
};

export function StatsCard({
  title,
  value,
  change,
  trend,
  subtitle = "Live telemetry",
  icon: Icon,
  accentColor = "blue",
}: StatsCardProps) {
  const accent = accentStyles[accentColor];

  return (
    <SpotlightCard className="rounded-xl">
      <Card
        className={cn(
          "glass-card border-border/60 transition-colors duration-300 h-full",
          accent.ring
        )}
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {title}
              </p>
              <p className="text-3xl font-bold tracking-tight text-foreground mt-1.5">
                {value}
              </p>
            </div>
            <div
              className={cn(
                "flex items-center justify-center h-11 w-11 rounded-xl border shrink-0 transition-transform duration-300 group-hover:scale-105",
                accent.iconBox
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-3.5 pt-3 border-t border-border/40">
            {trend === "up" ? (
              <TrendingUp className="h-3.5 w-3.5 text-success shrink-0" />
            ) : trend === "down" ? (
              <TrendingDown className="h-3.5 w-3.5 text-danger shrink-0" />
            ) : (
              <Minus className="h-3.5 w-3.5 text-blue-glow shrink-0" />
            )}
            <span
              className={cn(
                "text-xs font-semibold",
                trend === "up"
                  ? "text-success"
                  : trend === "down"
                  ? "text-danger"
                  : "text-blue-glow"
              )}
            >
              {change}
            </span>
            <span className="text-xs text-muted-foreground">· {subtitle}</span>
          </div>
        </CardContent>
      </Card>
    </SpotlightCard>
  );
}
