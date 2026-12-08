import Link from "next/link";
import { Shield, CheckCircle2, Lock, Sparkles, Search } from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";

interface AuthBrandPanelProps {
  heading: string;
  description: string;
}

const highlights = [
  { icon: Sparkles, label: "Gemini Claim & Entity Extraction" },
  { icon: Search, label: "Google Fact Check Tools API Discovery" },
  { icon: Lock, label: "SSRF, Magic-Byte & RLS Protections" },
  { icon: CheckCircle2, label: "Evidence-Gated Human Moderation" },
];

export function AuthBrandPanel({ heading, description }: AuthBrandPanelProps) {
  return (
    <div className="hidden lg:flex lg:w-1/2 relative bg-navy-900 items-center justify-center p-12 overflow-hidden border-r border-border/50">
      <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-45" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[380px] w-[380px] rounded-full bg-blue-accent/15 blur-[110px]" />

      <div className="relative max-w-md w-full space-y-8">
        <Link href="/" className="inline-flex items-center gap-3 group">
          <div className="flex items-center justify-center h-12 w-12 rounded-2xl bg-blue-accent/15 border border-blue-accent/30 group-hover:scale-105 transition-transform">
            <Shield className="h-7 w-7 text-blue-glow" />
          </div>
          <span className="text-3xl font-bold text-foreground tracking-tight">
            TruthLens<span className="text-blue-accent"> AI</span>
          </span>
        </Link>

        <div className="space-y-3">
          <h2 className="text-2xl font-bold text-foreground tracking-tight">
            {heading}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>

        <SpotlightCard
          tilt={false}
          className="glass-panel rounded-2xl p-5 space-y-3.5 animate-fade-up"
        >
          <p className="text-[11px] font-mono uppercase tracking-wider text-blue-glow">
            Platform Architecture
          </p>
          <div className="space-y-2.5">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 text-xs text-foreground/90"
              >
                <div className="flex items-center justify-center h-7 w-7 rounded-lg bg-blue-accent/15 border border-blue-accent/25 text-blue-glow shrink-0">
                  <item.icon className="h-3.5 w-3.5" />
                </div>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}
