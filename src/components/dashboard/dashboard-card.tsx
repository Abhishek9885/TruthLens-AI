import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface DashboardCardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  headerAction?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function DashboardCard({
  title,
  description,
  icon: Icon,
  headerAction,
  className,
  children,
}: DashboardCardProps) {
  return (
    <Card
      className={cn(
        "glass-card border-border/60 shadow-lg shadow-black/20",
        className
      )}
    >
      <CardHeader className="pb-4 border-b border-border/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              {Icon && (
                <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-blue-accent/15 border border-blue-accent/25 text-blue-glow">
                  <Icon className="h-4 w-4" />
                </div>
              )}
              <CardTitle className="text-base sm:text-lg font-semibold text-foreground tracking-tight">
                {title}
              </CardTitle>
            </div>
            {description && (
              <CardDescription className="text-xs sm:text-sm text-muted-foreground mt-1.5">
                {description}
              </CardDescription>
            )}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      </CardHeader>
      <CardContent className="pt-5">{children}</CardContent>
    </Card>
  );
}
