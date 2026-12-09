"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Shield,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Scale,
  Clock,
  FilePlus2,
  RefreshCw,
  ExternalLink,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Info,
  Link2,
  FileText,
  Image as ImageIcon,
  X,
} from "lucide-react";
import { StatsCard } from "@/components/dashboard/stats-card";
import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { cn } from "@/lib/utils";
import type { Submission, Profile } from "@/types/database";

type TypeFilter = "all" | "url" | "text" | "image";
type StatusGroupFilter = "all" | "pending" | "approved" | "flagged";

export default function DashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshIndex, setRefreshIndex] = useState(0);

  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [localSearch, setLocalSearch] = useState<string | null>(null);

  const paramStatus = searchParams.get("status");
  const statusFilter: StatusGroupFilter =
    paramStatus === "pending" ||
    paramStatus === "approved" ||
    paramStatus === "flagged"
      ? paramStatus
      : "all";

  const searchQuery = localSearch ?? searchParams.get("q") ?? "";

  const handleStatusFilterChange = (next: StatusGroupFilter) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "all") {
      params.delete("status");
    } else {
      params.set("status", next);
    }
    const qs = params.toString();
    router.replace(qs ? `/dashboard?${qs}` : "/dashboard");
  };

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const meRes = await fetch("/api/auth/me");
        if (meRes.ok) {
          const meData = await meRes.json();
          if (!ignore && meData?.profile) {
            setProfile(meData.profile);
          }
        }

        const res = await fetch("/api/submissions");
        const json = await res.json();
        if (!ignore) {
          if (!res.ok) {
            throw new Error(json.error || "Failed to load submissions.");
          }
          setSubmissions(json.submissions || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load dashboard data."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [refreshIndex]);

  const handleRefresh = () => {
    setLoading(true);
    setRefreshIndex((prev) => prev + 1);
  };

  // Compute User Statistics from actual submissions
  const totalSubmissions = submissions.length;
  const verifiedCount = submissions.filter((s) => {
    const meta = s.metadata as Record<string, unknown> | undefined;
    const aiVerdict = (meta?.ai_assessment as { verdict?: string } | undefined)
      ?.verdict;
    return (
      s.status === "approved" ||
      aiVerdict === "verified_true" ||
      aiVerdict === "verified"
    );
  }).length;

  const falseCount = submissions.filter((s) => {
    const meta = s.metadata as Record<string, unknown> | undefined;
    const aiVerdict = (meta?.ai_assessment as { verdict?: string } | undefined)
      ?.verdict;
    return (
      s.status === "rejected" ||
      s.status === "flagged" ||
      aiVerdict === "false"
    );
  }).length;

  const pendingReviewCount = submissions.filter((s) =>
    [
      "pending",
      "extracted",
      "in_review",
      "under_review",
      "pending_review",
      "needs_evidence",
    ].includes(s.status)
  ).length;

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((sub) => {
      if (typeFilter !== "all" && sub.submission_type !== typeFilter) {
        return false;
      }

      if (statusFilter === "approved" && sub.status !== "approved") {
        return false;
      }

      if (
        statusFilter === "flagged" &&
        sub.status !== "flagged" &&
        sub.status !== "rejected"
      ) {
        return false;
      }

      if (
        statusFilter === "pending" &&
        ![
          "pending",
          "extracted",
          "in_review",
          "under_review",
          "pending_review",
          "needs_evidence",
        ].includes(sub.status)
      ) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const title = (sub.title ?? "").toLowerCase();
        const url = (sub.source_url ?? "").toLowerCase();
        const id = sub.id.toLowerCase();
        const extracted = (sub.extracted_text ?? sub.raw_text ?? "").toLowerCase();
        if (
          !title.includes(q) &&
          !url.includes(q) &&
          !id.includes(q) &&
          !extracted.includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [submissions, typeFilter, statusFilter, searchQuery]);

  const getVerdictBadge = (verdict?: string | null) => {
    switch (verdict?.toLowerCase()) {
      case "verified":
      case "verified_true":
        return (
          <Badge className="bg-success/15 text-success border-success/30 font-medium text-[11px]">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Verified
          </Badge>
        );
      case "false":
        return (
          <Badge className="bg-danger/15 text-danger border-danger/30 font-medium text-[11px]">
            <XCircle className="h-3 w-3 mr-1" />
            False
          </Badge>
        );
      case "misleading":
        return (
          <Badge className="bg-warning/15 text-warning border-warning/30 font-medium text-[11px]">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Misleading
          </Badge>
        );
      case "partially_true":
        return (
          <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 font-medium text-[11px]">
            <Scale className="h-3 w-3 mr-1" />
            Partially True
          </Badge>
        );
      case "unverified":
      default:
        return (
          <Badge className="bg-muted text-muted-foreground border-border font-medium text-[11px]">
            <Info className="h-3 w-3 mr-1" />
            Unverified
          </Badge>
        );
    }
  };

  const getReviewStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <Badge className="bg-success/15 text-success border-success/30 font-semibold text-[11px]">
            <ShieldCheck className="h-3 w-3 mr-1" />
            Certified Approved
          </Badge>
        );
      case "flagged":
        return (
          <Badge className="bg-warning/15 text-warning border-warning/30 font-semibold text-[11px]">
            <ShieldAlert className="h-3 w-3 mr-1" />
            Flagged for Escalation
          </Badge>
        );
      case "needs_evidence":
        return (
          <Badge className="bg-blue-accent/15 text-blue-accent border-blue-accent/30 font-semibold text-[11px]">
            <Search className="h-3 w-3 mr-1" />
            Needs Additional Evidence
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-danger/15 text-danger border-danger/30 font-semibold text-[11px]">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected by Reviewer
          </Badge>
        );
      case "under_review":
        return (
          <Badge className="bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/30 font-semibold text-[11px]">
            <Clock className="h-3 w-3 mr-1 animate-pulse" />
            Under Editorial Review
          </Badge>
        );
      case "completed":
        return (
          <Badge className="bg-success/15 text-success border-success/30 font-semibold text-[11px]">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Analysis Completed
          </Badge>
        );
      case "in_review":
      case "pending_review":
      default:
        return (
          <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 font-semibold text-[11px]">
            <Clock className="h-3 w-3 mr-1" />
            Pending Human Review
          </Badge>
        );
    }
  };

  const getTypeIcon = (type: string) => {
    if (type === "url") return <Link2 className="h-3.5 w-3.5 text-blue-glow" />;
    if (type === "image") return <ImageIcon className="h-3.5 w-3.5 text-cyan-700 dark:text-cyan-400" />;
    return <FileText className="h-3.5 w-3.5 text-purple-700 dark:text-purple-300" />;
  };

  const getStageProgress = (sub: Submission) => {
    const meta = sub.metadata as Record<string, unknown> | undefined;
    const hasAi = Boolean(meta?.ai_analysis || meta?.ai_assessment);
    const hasHuman = ["approved", "flagged", "rejected", "needs_evidence"].includes(
      sub.status
    );
    return {
      ingested: true,
      analyzed: hasAi || ["in_review", "under_review", "completed", "approved", "flagged", "rejected"].includes(sub.status),
      reviewed: hasHuman,
    };
  };

  const clearFilters = () => {
    setTypeFilter("all");
    setLocalSearch(null);
    router.replace("/dashboard");
  };

  const hasActiveFilters =
    typeFilter !== "all" || statusFilter !== "all" || searchQuery.trim().length > 0;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            Personal Verification Hub
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track submitted election claims, AI-assisted syntheses, and certified human review decisions.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            size="sm"
            variant="outline"
            disabled={loading}
            onClick={handleRefresh}
            className="gap-1.5 text-xs border-border/60 bg-navy-900/70"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin text-blue-accent" : ""}`}
            />
            <span>Refresh</span>
          </Button>

          <Link href="/dashboard/submit">
            <Button
              size="sm"
              className="gap-2 bg-blue-accent hover:bg-blue-accent/90 text-white font-semibold shadow-md shadow-blue-accent/20"
            >
              <FilePlus2 className="h-4 w-4" />
              <span>Submit Content</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Admin Notice Callout (if logged in as admin) */}
      {profile?.role === "admin" && (
        <div className="glass-panel rounded-2xl border border-purple-500/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-purple-500/20 border border-purple-500/30 shrink-0">
              <Shield className="h-5 w-5 text-purple-700 dark:text-purple-300" />
            </div>
            <div>
              <p className="font-semibold text-purple-900 dark:text-purple-200 text-sm">
                Administrator Privileges Active
              </p>
              <p className="text-xs text-purple-700 dark:text-purple-300/80">
                Inspect all user submissions, certify evidence, and manage editorial verdicts in the Admin Review Console.
              </p>
            </div>
          </div>
          <Link href="/admin">
            <Button
              size="sm"
              className="gap-1.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shrink-0"
            >
              <span>Open Admin Console</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="My Submissions"
          value={String(totalSubmissions)}
          change="Account total"
          trend="neutral"
          subtitle="URL, text & OCR"
          icon={Search}
          accentColor="blue"
        />
        <StatsCard
          title="Verified Claims"
          value={String(verifiedCount)}
          change="Corroborated"
          trend="up"
          subtitle="Evidence backed"
          icon={CheckCircle2}
          accentColor="success"
        />
        <StatsCard
          title="Flagged / False"
          value={String(falseCount)}
          change="Needs caution"
          trend="down"
          subtitle="Disputed claims"
          icon={AlertTriangle}
          accentColor="danger"
        />
        <StatsCard
          title="Awaiting Review"
          value={String(pendingReviewCount)}
          change="In queue"
          trend="neutral"
          subtitle="Human moderation"
          icon={Clock}
          accentColor="warning"
        />
      </div>

      {/* Error Banner */}
      {error && (
        <div className="rounded-xl border border-danger/30 bg-danger/10 p-4 text-xs text-danger flex items-start gap-3">
          <XCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Dashboard Error</p>
            <p className="text-danger/90">{error}</p>
          </div>
        </div>
      )}

      {/* Submissions & Verification Lifecycle List */}
      <DashboardCard
        title="My Verification Reports"
        description="Filter your election submissions and inspect each AI synthesis alongside human certification status"
        icon={ShieldCheck}
        headerAction={
          hasActiveFilters ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-xs text-muted-foreground hover:text-foreground gap-1 h-8"
            >
              <X className="h-3.5 w-3.5" />
              <span>Clear Filters</span>
            </Button>
          ) : null
        }
      >
        {/* Interactive Filter & Search Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-5 mb-5 border-b border-border/40">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Filter by title, URL, extracted text, or ID…"
              className="pl-9 h-9 bg-navy-900/80 border-border/60 text-xs sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["all", "url", "text", "image"] as TypeFilter[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={cn(
                  "px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer capitalize",
                  typeFilter === type
                    ? "bg-blue-accent/20 text-blue-glow border-blue-accent/40"
                    : "bg-navy-900/60 text-muted-foreground border-border/50 hover:text-foreground"
                )}
              >
                {type === "all" ? "All Types" : type}
              </button>
            ))}

            <span className="h-4 w-px bg-border/60 mx-0.5 hidden sm:inline-block" />

            {(
              [
                { key: "all", label: "All Statuses" },
                { key: "pending", label: "Pending" },
                { key: "approved", label: "Approved" },
                { key: "flagged", label: "Flagged / Rejected" },
              ] as { key: StatusGroupFilter; label: string }[]
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleStatusFilterChange(item.key)}
                className={cn(
                  "px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer",
                  statusFilter === item.key
                    ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/40"
                    : "bg-navy-900/60 text-muted-foreground border-border/50 hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {loading && submissions.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <RefreshCw className="h-8 w-8 animate-spin text-blue-accent mx-auto" />
            <p className="text-xs text-muted-foreground">
              Loading your verification records…
            </p>
          </div>
        ) : submissions.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <Info className="h-8 w-8 text-muted-foreground mx-auto" />
            <p className="text-sm font-semibold text-foreground">
              No Submissions Yet
            </p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Submit news article URLs, political statements, or social media screenshots to extract claims and verify election facts.
            </p>
            <Link href="/dashboard/submit" className="inline-block pt-2">
              <Button
                size="sm"
                className="gap-2 bg-blue-accent text-white font-semibold text-xs"
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                <span>Submit Your First Claim</span>
              </Button>
            </Link>
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <Search className="h-7 w-7 text-muted-foreground mx-auto" />
            <p className="text-sm font-semibold text-foreground">
              No matching submissions
            </p>
            <p className="text-xs text-muted-foreground">
              Try adjusting your search query or clearing active filters.
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={clearFilters}
              className="text-xs"
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredSubmissions.map((sub, idx) => {
              const meta = sub.metadata as Record<string, unknown> | undefined;
              const aiAssessment = meta?.ai_assessment as
                | { verdict?: string; confidence_score?: number; summary?: string }
                | undefined;
              const metaHumanReview = meta?.human_review as
                | { final_verdict?: string; decision?: string }
                | undefined;
              const humanCertifiedVerdict =
                sub.latest_review?.final_verdict ||
                metaHumanReview?.final_verdict ||
                null;
              const progress = getStageProgress(sub);

              return (
                <ScrollReveal key={sub.id} delayMs={Math.min(idx * 55, 280)}>
                  <SpotlightCard
                    tilt={false}
                    className="rounded-xl border border-border/50 bg-navy-900/70 hover:border-blue-accent/45 p-4 sm:p-5 transition-colors space-y-3.5"
                  >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className="text-[10px] uppercase font-mono border-blue-accent/30 bg-blue-accent/10 text-blue-glow gap-1"
                        >
                          {getTypeIcon(sub.submission_type)}
                          {sub.submission_type}
                        </Badge>
                        {getReviewStatusBadge(sub.status)}
                        <span className="text-[11px] text-muted-foreground">
                          {new Date(sub.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-semibold text-foreground truncate">
                        {sub.title || sub.source_url || "Untitled Content"}
                      </h3>

                      {sub.source_url && (
                        <p className="text-xs text-muted-foreground truncate">
                          Source: {sub.source_url}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-border/30">
                      <div className="text-left lg:text-right space-y-1 text-xs">
                        <div className="flex items-center lg:justify-end gap-1.5">
                          <span className="text-muted-foreground text-[11px]">
                            AI Preliminary:
                          </span>
                          {getVerdictBadge(aiAssessment?.verdict)}
                        </div>
                        {humanCertifiedVerdict && (
                          <div className="flex items-center lg:justify-end gap-1.5">
                            <span className="text-muted-foreground text-[11px]">
                              Human Certified:
                            </span>
                            {getVerdictBadge(humanCertifiedVerdict)}
                          </div>
                        )}
                        {typeof aiAssessment?.confidence_score === "number" && (
                          <p className="text-[11px] text-muted-foreground font-mono">
                            Confidence:{" "}
                            <strong className="text-foreground">
                              {aiAssessment.confidence_score}%
                            </strong>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {profile?.role === "admin" && (
                          <Link href={`/admin/review/${sub.id}`}>
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5 text-xs border-purple-500/40 text-purple-700 dark:text-purple-300 hover:bg-purple-500/15"
                            >
                              <ShieldCheck className="h-3 w-3" />
                              <span>Review</span>
                            </Button>
                          </Link>
                        )}
                        <Link href={`/analyze/${sub.id}`}>
                          <Button
                            size="sm"
                            className="gap-1.5 text-xs bg-navy-800 hover:bg-blue-accent text-foreground hover:text-white border border-border/70 hover:border-blue-accent transition-colors"
                          >
                            <span>Open Workspace</span>
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Mini Verification Pipeline Progress Bar */}
                  <div className="pt-2.5 border-t border-border/30 flex flex-wrap items-center justify-between gap-3 text-[11px] text-muted-foreground">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1 text-success">
                        <CheckCircle2 className="h-3 w-3" /> Ingested
                      </span>
                      <span className="text-border">→</span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1",
                          progress.analyzed ? "text-success" : "text-muted-foreground"
                        )}
                      >
                        {progress.analyzed ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        AI Analyzed
                      </span>
                      <span className="text-border">→</span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1",
                          progress.reviewed ? "text-blue-glow font-medium" : "text-muted-foreground"
                        )}
                      >
                        {progress.reviewed ? (
                          <ShieldCheck className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {progress.reviewed ? "Human Reviewed" : "Pending Human Review"}
                      </span>
                    </div>

                    <span className="font-mono text-[10px] text-muted-foreground">
                      ID: {sub.id.slice(0, 8)}
                    </span>
                  </div>
                  </SpotlightCard>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </DashboardCard>
    </div>
  );
}
