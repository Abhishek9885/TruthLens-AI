"use client";

import { useState } from "react";
import { Shield, ScanText, Scale, Lock, CheckCircle2 } from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ShowcaseItem {
  id: string;
  label: string;
  icon: typeof Shield;
  badge: string;
  title: string;
  description: string;
  checks: string[];
  codeSnippet: string;
}

const ITEMS: ShowcaseItem[] = [
  {
    id: "ssrf",
    label: "SSRF Defense",
    icon: Shield,
    badge: "URL Extraction Security",
    title: "Multi-Layer Server-Side Request Forgery Guard",
    description:
      "Every submitted news URL is verified before and during fetch across DNS resolution, CIDR blocks, and manual redirect hops.",
    checks: [
      "Strictly restricts schemes to HTTP and HTTPS",
      "Blocks localhost, RFC1918 private networks, and cloud metadata IPs",
      "Validates every redirect hop (max 5 hops) with 10s timeout & 2 MB cap",
    ],
    codeSnippet: "validatePublicHttpUrl(url) -> assertPublicHost(hostname) -> fetchWithValidatedRedirects()",
  },
  {
    id: "ocr",
    label: "Magic-Byte & OCR",
    icon: ScanText,
    badge: "Image Security & Storage",
    title: "Binary Signature Verification + Private Bucket Storage",
    description:
      "Uploaded screenshots undergo binary header inspection to prevent disguised executables and SVG XSS payloads.",
    checks: [
      "Verifies JPEG, PNG, WebP, and GIF binary magic bytes",
      "Extracts visible text via Tesseract.js without assuming authenticity",
      "Stores raw images in a private Supabase bucket via signed URLs",
    ],
    codeSnippet: "verifyImageMagicBytes(bytes, mime) -> extractTextFromImageBuffer() -> createSignedUrl(900s)",
  },
  {
    id: "evidence",
    label: "Zero-Evidence Rule",
    icon: Scale,
    badge: "Epistemic Safety",
    title: "Evidence-Grounded Preliminary Verdicts",
    description:
      "Absence of matching fact-checks never defaults to true or false. AI claims stay unverified until documentary sources exist.",
    checks: [
      "Prompt-isolates untrusted user content inside <untrusted_content>",
      "Deduplicates canonical URLs and preserves publisher ratings verbatim",
      "Zero retrieved sources strictly produce 'unverified' preliminary status",
    ],
    codeSnippet: "if (evidence.length === 0) return { verdict: 'unverified', requiresHumanReview: true };",
  },
  {
    id: "governance",
    label: "RBAC & Audit Logs",
    icon: Lock,
    badge: "Human Editorial Gate",
    title: "Immutable AI Verdicts + Atomic Audit Logging",
    description:
      "Human editorial certification keeps original AI predictions intact and logs every administrative change atomically.",
    checks: [
      "Database trigger blocks non-admin role self-escalation",
      "Evidence Inspection Gate blocks approval without source verification",
      "Atomic submit_human_review RPC writes reviews and audit_logs together",
    ],
    codeSnippet: "if (decision === 'approved' && !evidenceInspected) throw new Error('Inspect evidence first');",
  },
];

export function SecurityShowcaseTabs() {
  const [activeId, setActiveId] = useState<string>(ITEMS[0].id);
  const current = ITEMS.find((item) => item.id === activeId) ?? ITEMS[0];

  return (
    <SpotlightCard
      tilt={false}
      className="glass-panel rounded-2xl p-5 sm:p-7 space-y-6"
    >
      {/* Interactive Tab Selector */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border/50 pb-4">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className={cn(
                "inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer",
                active
                  ? "bg-blue-accent text-white border-blue-accent shadow-md shadow-blue-accent/25"
                  : "bg-navy-900/70 text-muted-foreground border-border/60 hover:text-foreground hover:border-blue-accent/40"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Dynamic Active Panel */}
      <div
        key={current.id}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center animate-fade-up"
      >
        <div className="lg:col-span-7 space-y-3 text-left">
          <Badge className="bg-blue-accent/15 text-blue-glow border-blue-accent/30 font-mono text-[11px]">
            {current.badge}
          </Badge>
          <h3 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
            {current.title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {current.description}
          </p>
          <ul className="space-y-2 pt-1">
            {current.checks.map((check) => (
              <li
                key={check}
                className="flex items-start gap-2 text-xs sm:text-sm text-foreground/90"
              >
                <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" />
                <span>{check}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-xl border border-border/60 bg-navy-950/80 p-4 space-y-2 text-left">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              <span>Enforced Runtime Guard</span>
              <span className="text-success">Active</span>
            </div>
            <pre className="text-[11px] font-mono text-blue-glow whitespace-pre-wrap break-all leading-relaxed">
              {current.codeSnippet}
            </pre>
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
}
