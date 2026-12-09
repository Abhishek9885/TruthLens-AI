"use client";

import { useEffect, useState, use, Suspense } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Calendar,
  MapPin,
  Tag,
  Users,
  ExternalLink,
  RefreshCw,
  FileText,
  Shield,
  Copy,
  Check,
  Globe,
  Radio,
  BookOpen,
  Info,
  ChevronDown,
  ChevronUp,
  Scale,
  ShieldAlert,
  FileCheck2,
  ShieldCheck,
  UserCheck,
  Clock,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import type { GeminiAnalysisResponse, ExtractedClaim } from "@/types/claim-analysis";
import type { Submission } from "@/types/database";
import type {
  RetrieveEvidenceApiResponse,
  EvidenceType,
} from "@/types/evidence";
import type {
  VerifyApiResponse,
  VerificationVerdict,
  ClaimVerificationResult,
} from "@/types/verification";
import type { ReviewWorkspaceData } from "@/types/review";

interface PageProps {
  params: Promise<{ id: string }>;
}

function AnalyzeContent({ params }: PageProps) {
  const { id } = use(params);

  const [submission, setSubmission] = useState<Submission | null>(null);
  const [analysis, setAnalysis] = useState<GeminiAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedQuery, setCopiedQuery] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Evidence Discovery & Retrieval state
  const [evidenceData, setEvidenceData] = useState<RetrieveEvidenceApiResponse | null>(null);
  const [retrievingEvidence, setRetrievingEvidence] = useState(false);
  const [evidenceError, setEvidenceError] = useState<string | null>(null);
  const [expandedEvidence, setExpandedEvidence] = useState<Record<string, boolean>>({});

  // Verification Reasoning & Synthesis state
  const [verificationData, setVerificationData] = useState<VerifyApiResponse | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [expandedClaimReport, setExpandedClaimReport] = useState<Record<string, boolean>>({});

  // Human Editorial Review Certification state
  const [reviewData, setReviewData] = useState<ReviewWorkspaceData | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const handleTriggerAnalysis = async () => {
    setAnalyzing(true);
    setError(null);

    try {
      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: id, forceReanalyze: true }),
      });
      const analyzeData = await analyzeRes.json();
      if (!analyzeRes.ok) {
        throw new Error(analyzeData.error || "Analysis failed.");
      }
      setAnalysis(analyzeData.analysis);

      // Refresh submission metadata
      const res = await fetch(`/api/analyze?submissionId=${id}`);
      const data = await res.json();
      if (res.ok && data.submission) {
        setSubmission(data.submission);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDiscoverEvidence = async (forceRefresh = false) => {
    setRetrievingEvidence(true);
    setEvidenceError(null);
    try {
      const res = await fetch("/api/evidence/retrieve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: id, forceRefresh }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to retrieve fact-check evidence.");
      }
      setEvidenceData(data);
    } catch (err) {
      setEvidenceError(
        err instanceof Error ? err.message : "Evidence retrieval failed."
      );
    } finally {
      setRetrievingEvidence(false);
    }
  };

  const handleRunVerification = async (forceReverify = false) => {
    setVerifying(true);
    setVerifyError(null);
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: id, forceReverify }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Verification synthesis failed.");
      }
      setVerificationData(data);

      // Refresh submission metadata
      const subRes = await fetch(`/api/analyze?submissionId=${id}`);
      const subData = await subRes.json();
      if (subRes.ok && subData.submission) {
        setSubmission(subData.submission);
      }
    } catch (err) {
      setVerifyError(
        err instanceof Error ? err.message : "Verification request failed."
      );
    } finally {
      setVerifying(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    async function fetchSubmissionData() {
      try {
        const res = await fetch(`/api/analyze?submissionId=${id}`);
        const data = await res.json();
        if (ignore) return;

        if (!res.ok) {
          throw new Error(data.error || "Failed to load submission data.");
        }

        setSubmission(data.submission);
        if (data.analysis) {
          setAnalysis(data.analysis);
        }

        // Fetch saved evidence if already retrieved
        try {
          const evRes = await fetch(`/api/evidence/retrieve?submissionId=${id}`);
          const evData = await evRes.json();
          if (!ignore && evRes.ok && evData.success) {
            setEvidenceData(evData);
          }
        } catch {
          // ignore background evidence fetch error
        }

        // Fetch saved verification results if already generated
        try {
          const verRes = await fetch(`/api/verify?submissionId=${id}`);
          const verData = await verRes.json();
          if (!ignore && verRes.ok && verData.success && verData.report) {
            setVerificationData(verData);
          }
        } catch {
          // ignore background verification fetch error
        }

        // Fetch human review certification status and current user role
        try {
          const [revRes, meRes] = await Promise.all([
            fetch(`/api/reviews/${id}`),
            fetch("/api/auth/me"),
          ]);
          if (!ignore && revRes.ok) {
            const revJson = await revRes.json();
            if (revJson?.success && revJson?.data) {
              setReviewData(revJson.data as ReviewWorkspaceData);
            }
          }
          if (!ignore && meRes.ok) {
            const meJson = await meRes.json();
            if (meJson?.profile?.role === "admin") {
              setIsAdmin(true);
            }
          }
        } catch {
          // ignore background review/role fetch error
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "An unexpected error occurred."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchSubmissionData();

    return () => {
      ignore = true;
    };
  }, [id]);

  const copyQuery = (query: string) => {
    navigator.clipboard.writeText(query);
    setCopiedQuery(query);
    setTimeout(() => setCopiedQuery(null), 2000);
  };

  const getClaimTypeBadge = (type: string) => {
    switch (type.toLowerCase()) {
      case "verifiable factual claim":
        return (
          <Badge className="bg-success/10 text-success border-success/30">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Factual Claim
          </Badge>
        );
      case "opinion":
        return (
          <Badge className="bg-blue-accent/10 text-blue-accent border-blue-accent/30">
            Opinion / Editorial
          </Badge>
        );
      case "prediction":
        return (
          <Badge className="bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30">
            Speculative Prediction
          </Badge>
        );
      case "satire":
        return (
          <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30">
            Satire / Parody
          </Badge>
        );
      case "unsupported allegation":
        return (
          <Badge className="bg-danger/10 text-danger border-danger/30">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Unsupported Allegation
          </Badge>
        );
      default:
        return (
          <Badge className="bg-muted text-muted-foreground border-border">
            {type}
          </Badge>
        );
    }
  };

  const getEvidenceTypeBadge = (type: EvidenceType | string) => {
    switch (type.toLowerCase()) {
      case "supporting":
        return (
          <Badge className="bg-success/15 text-success border-success/30 font-medium">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Supporting Evidence
          </Badge>
        );
      case "contradicting":
        return (
          <Badge className="bg-danger/15 text-danger border-danger/30 font-medium">
            <XCircle className="h-3 w-3 mr-1" />
            Contradicting Evidence
          </Badge>
        );
      case "contextual":
        return (
          <Badge className="bg-blue-accent/15 text-blue-accent border-blue-accent/30 font-medium">
            <Info className="h-3 w-3 mr-1" />
            Contextual Background
          </Badge>
        );
      default:
        return (
          <Badge className="bg-muted text-muted-foreground border-border">
            Unclassified
          </Badge>
        );
    }
  };

  const getVerdictBadge = (verdict: VerificationVerdict | string) => {
    switch (verdict?.toLowerCase()) {
      case "verified":
        return (
          <Badge className="bg-success/15 text-success border-success/30 font-semibold px-2.5 py-0.5 text-xs">
            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
            Verified
          </Badge>
        );
      case "false":
        return (
          <Badge className="bg-danger/15 text-danger border-danger/30 font-semibold px-2.5 py-0.5 text-xs">
            <XCircle className="h-3.5 w-3.5 mr-1" />
            False
          </Badge>
        );
      case "misleading":
        return (
          <Badge className="bg-warning/15 text-warning border-warning/30 font-semibold px-2.5 py-0.5 text-xs">
            <AlertTriangle className="h-3.5 w-3.5 mr-1" />
            Misleading
          </Badge>
        );
      case "partially_true":
        return (
          <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 font-semibold px-2.5 py-0.5 text-xs">
            <Scale className="h-3.5 w-3.5 mr-1" />
            Partially True
          </Badge>
        );
      case "unverified":
      default:
        return (
          <Badge className="bg-muted text-muted-foreground border-border font-semibold px-2.5 py-0.5 text-xs">
            <HelpCircle className="h-3.5 w-3.5 mr-1" />
            Unverified
          </Badge>
        );
    }
  };

  const filteredClaims =
    analysis?.claims.filter((c: ExtractedClaim) =>
      categoryFilter === "all" ? true : c.category === categoryFilter
    ) ?? [];

  const uniqueCategories = Array.from(
    new Set(analysis?.claims.map((c) => c.category) ?? [])
  );

  const metaHumanReview = (submission?.metadata as Record<string, unknown> | undefined)
    ?.human_review as
    | {
        decision?: string;
        final_verdict?: string;
        notes?: string;
        reviewed_at?: string;
      }
    | undefined;

  const latestHistoryEntry =
    reviewData?.reviewHistory && reviewData.reviewHistory.length > 0
      ? reviewData.reviewHistory[reviewData.reviewHistory.length - 1]
      : null;

  const humanDecision =
    reviewData?.report?.human_review_status &&
    reviewData.report.human_review_status !== "pending_review" &&
    reviewData.report.human_review_status !== "under_review"
      ? reviewData.report.human_review_status
      : latestHistoryEntry?.decision ||
        metaHumanReview?.decision ||
        (submission &&
        ["approved", "flagged", "needs_evidence", "rejected"].includes(submission.status)
          ? submission.status
          : null);

  const humanFinalVerdict =
    reviewData?.report?.final_human_verdict ||
    latestHistoryEntry?.final_verdict ||
    metaHumanReview?.final_verdict ||
    null;

  const humanReviewerNotes =
    reviewData?.report?.reviewer_notes ||
    latestHistoryEntry?.notes ||
    metaHumanReview?.notes ||
    null;

  const humanReviewedAt =
    reviewData?.report?.reviewed_at ||
    latestHistoryEntry?.created_at ||
    metaHumanReview?.reviewed_at ||
    null;

  const humanReviewerName =
    latestHistoryEntry?.reviewer?.full_name ||
    latestHistoryEntry?.reviewer?.email ||
    null;

  const isHumanVerified = Boolean(humanDecision || humanFinalVerdict);

  return (
    <div className="min-h-screen bg-navy-950 text-foreground relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 bg-grid-navy opacity-25" />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-16 border-b border-border/50 bg-navy-950/85 backdrop-blur-xl px-4 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Button>
          </Link>
          <Separator orientation="vertical" className="h-5 bg-border/50 hidden sm:block" />
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-accent" />
            <span className="font-bold tracking-tight text-sm sm:text-base">
              TruthLens<span className="text-blue-accent"> AI</span>
            </span>
            <span className="text-xs text-muted-foreground hidden md:inline">
              · Verification Workspace
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Link href="/dashboard/submit" className="hidden sm:inline-block">
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground">
              New Submission
            </Button>
          </Link>
          <Button
            size="sm"
            variant="outline"
            disabled={analyzing || loading}
            onClick={handleTriggerAnalysis}
            className="gap-2 border-blue-accent/30 hover:border-blue-accent/60 bg-navy-900/70"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${analyzing ? "animate-spin text-blue-accent" : ""}`} />
            <span>{analyzing ? "Analyzing with Gemini…" : analysis ? "Re-Analyze Content" : "Analyze Claims"}</span>
          </Button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Error Banner */}
        {error && (
          <div className="rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger flex items-start gap-3">
            <XCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Analysis Notice</p>
              <p className="text-danger/90">{error}</p>
            </div>
          </div>
        )}

        {/* Loading state */}
        {loading && !submission && (
          <div className="py-24 text-center space-y-4">
            <RefreshCw className="h-8 w-8 animate-spin text-blue-accent mx-auto" />
            <p className="text-sm text-muted-foreground">Loading submission and extraction data…</p>
          </div>
        )}

        {submission && (
          <>
            {/* Header / Submission Info */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-border/40">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="uppercase text-[11px] border-blue-accent/30 text-blue-glow">
                    {submission.submission_type}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    ID: <code className="text-foreground/80">{submission.id}</code>
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                  {submission.title || submission.source_url || "Untitled Content"}
                </h1>
                {submission.source_url && (
                  <a
                    href={submission.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-blue-accent hover:underline break-all"
                  >
                    <span>{submission.source_url}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                )}
              </div>

              {/* Status Indicator */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Analysis Status</p>
                  <p className="text-sm font-semibold text-foreground capitalize">
                    {analysis ? analysis.overallAssessment.analysisStatus.replace(/_/g, " ") : submission.status}
                  </p>
                </div>
                <div className="h-9 w-9 rounded-lg bg-navy-800 border border-border/60 flex items-center justify-center text-blue-accent">
                  <Sparkles className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Dynamic 5-Stage Pipeline Progress Tracker */}
            <ScrollReveal>
              <SpotlightCard tilt={false} className="glass-panel rounded-2xl p-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {[
                    {
                      label: "1. Content Ingested",
                      sub: submission.submission_type.toUpperCase() + " validated",
                      done: true,
                      active: false,
                      icon: FileCheck2,
                    },
                    {
                      label: "2. Gemini Extraction",
                      sub: analyzing
                        ? "Extracting claims…"
                        : analysis
                        ? `${analysis.claims.length} claim(s) parsed`
                        : "Ready to extract",
                      done: Boolean(analysis),
                      active: analyzing,
                      icon: Sparkles,
                    },
                    {
                      label: "3. Fact-Check Evidence",
                      sub: retrievingEvidence
                        ? "Searching Fact Check API…"
                        : evidenceData
                        ? `${evidenceData.totalEvidenceRetrieved} source(s) matched`
                        : "Pending search",
                      done: Boolean(evidenceData),
                      active: retrievingEvidence,
                      icon: Search,
                    },
                    {
                      label: "4. AI Synthesis",
                      sub: verifying
                        ? "Synthesizing verdict…"
                        : verificationData?.report
                        ? "Preliminary report ready"
                        : "Ready after evidence",
                      done: Boolean(verificationData?.report),
                      active: verifying,
                      icon: Scale,
                    },
                    {
                      label: "5. Human Certification",
                      sub: isHumanVerified
                        ? `Status: ${String(humanDecision).replace(/_/g, " ")}`
                        : "Awaiting human review",
                      done: isHumanVerified,
                      active: !isHumanVerified && Boolean(verificationData?.report),
                      icon: ShieldCheck,
                    },
                  ].map((stage) => {
                    const StageIcon = stage.icon;
                    return (
                      <div
                        key={stage.label}
                        className={`rounded-xl border px-3.5 py-3 flex items-center gap-3 transition-all ${
                          stage.active
                            ? "border-blue-accent/60 bg-blue-accent/15 shadow-sm shadow-blue-accent/20"
                            : stage.done
                            ? "border-success/35 bg-success/10"
                            : "border-border/50 bg-navy-900/60"
                        }`}
                      >
                        <div
                          className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                            stage.active
                              ? "bg-blue-accent/25 text-blue-glow animate-pulse"
                              : stage.done
                              ? "bg-success/20 text-success"
                              : "bg-navy-800 text-muted-foreground"
                          }`}
                        >
                          <StageIcon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {stage.label}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate capitalize">
                            {stage.sub}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </SpotlightCard>
            </ScrollReveal>

            {/* Human Editorial Certification Status Card */}
            <ScrollReveal delayMs={60}>
              <SpotlightCard
                tilt={false}
                glowColor={
                  humanDecision === "approved"
                    ? "rgba(34, 197, 94, 0.16)"
                    : "rgba(59, 130, 246, 0.16)"
                }
                className={`rounded-2xl border p-5 ${
                  humanDecision === "approved"
                    ? "glass-card border-success/40"
                    : humanDecision === "rejected"
                    ? "glass-card border-danger/40"
                    : humanDecision === "flagged"
                    ? "glass-card border-warning/40"
                    : "glass-card border-border/60"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        <UserCheck className="h-4 w-4 text-blue-accent" />
                        <span>Human Editorial Verification Status</span>
                      </span>
                      {humanDecision === "approved" && (
                        <Badge className="bg-success/15 text-success border-success/30 text-xs font-semibold">
                          <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                          Certified by Human Reviewer
                        </Badge>
                      )}
                      {humanDecision === "flagged" && (
                        <Badge className="bg-warning/15 text-warning border-warning/30 text-xs font-semibold">
                          <AlertTriangle className="h-3.5 w-3.5 mr-1" />
                          Flagged for Escalation
                        </Badge>
                      )}
                      {(humanDecision === "needs_evidence" ||
                        humanDecision === "needs_more_evidence") && (
                        <Badge className="bg-blue-accent/15 text-blue-glow border-blue-accent/30 text-xs font-semibold">
                          <Search className="h-3.5 w-3.5 mr-1" />
                          Needs Additional Evidence
                        </Badge>
                      )}
                      {humanDecision === "rejected" && (
                        <Badge className="bg-danger/15 text-danger border-danger/30 text-xs font-semibold">
                          <XCircle className="h-3.5 w-3.5 mr-1" />
                          Rejected by Reviewer
                        </Badge>
                      )}
                      {!isHumanVerified && (
                        <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 text-xs font-semibold">
                          <Clock className="h-3.5 w-3.5 mr-1" />
                          Pending Human Review
                        </Badge>
                      )}
                    </div>

                    {isHumanVerified ? (
                      <div className="space-y-1.5 text-xs sm:text-sm">
                        <div className="flex flex-wrap items-center gap-3">
                          {humanFinalVerdict && (
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground text-xs">
                                Certified Final Verdict:
                              </span>
                              {getVerdictBadge(humanFinalVerdict)}
                            </div>
                          )}
                          {humanReviewerName && (
                            <span className="text-xs text-muted-foreground">
                              Reviewer:{" "}
                              <strong className="text-foreground">{humanReviewerName}</strong>
                            </span>
                          )}
                          {humanReviewedAt && (
                            <span className="text-xs text-muted-foreground">
                              Reviewed: {new Date(humanReviewedAt).toLocaleString()}
                            </span>
                          )}
                        </div>
                        {humanReviewerNotes && (
                          <p className="text-xs text-foreground/90 rounded-lg bg-muted/60 dark:bg-navy-950/60 border border-border/50 px-3 py-2">
                            <span className="font-semibold text-muted-foreground">
                              Editorial Notes:{" "}
                            </span>
                            {humanReviewerNotes}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        AI claim extraction and verification reasoning are preliminary only. An authorized editorial reviewer must inspect the evidence and certify the final verdict in the Admin Review Console.
                      </p>
                    )}
                  </div>

                  {isAdmin && (
                    <Link href={`/admin/review/${id}`} className="shrink-0">
                      <Button
                        size="sm"
                        className="gap-1.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-md shadow-purple-500/20"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>
                          {isHumanVerified ? "Update Human Review" : "Certify in Admin Review"}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  )}
                </div>
              </SpotlightCard>
            </ScrollReveal>

            {/* If no analysis yet, prompt user to trigger it */}
            {!analysis && !analyzing && (
              <Card className="bg-navy-900/60 border-border/60 text-center py-12 px-4">
                <CardHeader className="space-y-2">
                  <div className="h-14 w-14 rounded-2xl bg-blue-accent/10 border border-blue-accent/30 text-blue-accent mx-auto flex items-center justify-center">
                    <Sparkles className="h-7 w-7" />
                  </div>
                  <CardTitle className="text-xl">Intelligent Claim Extraction Ready</CardTitle>
                  <CardDescription className="max-w-md mx-auto text-sm">
                    TruthLens AI uses Google Gemini to analyze the submitted text, determine election relevance, and extract individual verifiable claims.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <Button
                    size="lg"
                    onClick={handleTriggerAnalysis}
                    className="gap-2 px-6 bg-blue-accent hover:bg-blue-accent/90"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Run Gemini Claim Extraction</span>
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Analysis in progress */}
            {analyzing && (
              <Card className="bg-navy-900/60 border-blue-accent/40 text-center py-16 px-4 space-y-4">
                <RefreshCw className="h-10 w-10 animate-spin text-blue-accent mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-foreground">Extracting Claims with Gemini…</h3>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                    Understanding content context, separating factual statements from opinions, and generating evidence search queries.
                  </p>
                </div>
              </Card>
            )}

            {/* Analysis Results Display */}
            {analysis && (
              <div className="space-y-8">
                {/* 1. Content Overview & Metadata Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Column: Summary & Scope */}
                  <Card className="lg:col-span-8 bg-navy-900/70 border-border/60">
                    <CardHeader className="pb-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <FileText className="h-4 w-4 text-blue-accent" />
                          Content Understanding & Scope
                        </CardTitle>
                        <div className="flex items-center gap-2">
                          {analysis.contentAnalysis.isElectionRelated ? (
                            <Badge className="bg-success/10 text-success border-success/30">
                              <Radio className="h-3 w-3 mr-1 animate-pulse" />
                              Election-Related
                            </Badge>
                          ) : (
                            <Badge className="bg-muted text-muted-foreground border-border">
                              Non-Election Content
                            </Badge>
                          )}
                          <Badge variant="outline" className="text-xs">
                            Lang: {analysis.contentAnalysis.language.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4 text-sm">
                      <div className="rounded-lg bg-navy-950/70 border border-border/40 p-4">
                        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                          Executive Summary
                        </p>
                        <p className="text-foreground/95 leading-relaxed">
                          {analysis.contentAnalysis.summary}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div className="p-3 rounded-lg bg-navy-950/40 border border-border/30">
                          <span className="text-muted-foreground block mb-0.5">Primary Topic</span>
                          <span className="font-medium text-foreground">{analysis.contentAnalysis.mainTopic}</span>
                        </div>
                        <div className="p-3 rounded-lg bg-navy-950/40 border border-border/30">
                          <span className="text-muted-foreground block mb-0.5">Election Type</span>
                          <span className="font-medium text-foreground">
                            {analysis.contentAnalysis.electionType || "Unspecified"}
                          </span>
                        </div>
                        <div className="p-3 rounded-lg bg-navy-950/40 border border-border/30">
                          <span className="text-muted-foreground block mb-0.5">Region / Jurisdiction</span>
                          <span className="font-medium text-foreground">
                            {analysis.contentAnalysis.region || "Unspecified"}
                          </span>
                        </div>
                      </div>

                      {analysis.contentAnalysis.importantDates.length > 0 && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                          <Calendar className="h-3.5 w-3.5 text-blue-accent shrink-0" />
                          <span>Important Dates:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {analysis.contentAnalysis.importantDates.map((d, i) => (
                              <Badge key={i} variant="secondary" className="text-[11px] font-mono">
                                {d}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Right Column: Named Entities */}
                  <Card className="lg:col-span-4 bg-navy-900/70 border-border/60">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <Users className="h-4 w-4 text-blue-accent" />
                        Key Named Entities ({analysis.entities.length})
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Recognized officials, organizations, locations & laws
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 max-h-72 overflow-y-auto text-xs pr-1">
                      {analysis.entities.length === 0 ? (
                        <p className="text-muted-foreground italic py-4 text-center">No specific named entities detected.</p>
                      ) : (
                        analysis.entities.map((ent, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-lg bg-navy-950/60 border border-border/40 space-y-0.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-foreground">{ent.name}</span>
                              <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
                                {ent.type}
                              </Badge>
                            </div>
                            {ent.context && (
                              <p className="text-muted-foreground text-[11px] line-clamp-2">
                                {ent.context}
                              </p>
                            )}
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* 2. Extracted Claims Section */}
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                        <span>Individual Extracted Claims</span>
                        <Badge className="bg-blue-accent/20 text-blue-accent border-blue-accent/30 text-xs">
                          {analysis.claims.length} Total
                        </Badge>
                        <Badge className="bg-success/15 text-success border-success/30 text-xs">
                          {analysis.claims.filter((c) => c.isVerifiable).length} Verifiable
                        </Badge>
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Factual claims are structured individually for evidence retrieval. Verification verdicts are determined in subsequent stages.
                      </p>
                    </div>

                    {/* Category Filter */}
                    {uniqueCategories.length > 1 && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Category:</span>
                        <select
                          value={categoryFilter}
                          onChange={(e) => setCategoryFilter(e.target.value)}
                          className="bg-navy-900 border border-border/60 rounded-lg px-2.5 py-1 text-xs text-foreground focus:outline-none focus:border-blue-accent"
                        >
                          <option value="all">All Categories ({analysis.claims.length})</option>
                          {uniqueCategories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {filteredClaims.length === 0 ? (
                    <Card className="bg-navy-900/40 border-border/40 p-8 text-center text-sm text-muted-foreground">
                      No claims found matching this category filter.
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {filteredClaims.map((claim, idx) => (
                        <Card
                          key={claim.id || idx}
                          className="bg-navy-900/70 border-border/60 hover:border-border transition-colors space-y-3"
                        >
                          <CardHeader className="pb-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs text-muted-foreground">#{idx + 1}</span>
                                <Badge variant="outline" className="text-xs gap-1 border-border">
                                  <Tag className="h-3 w-3 text-blue-accent" />
                                  <span>{claim.category}</span>
                                </Badge>
                                {getClaimTypeBadge(claim.claimType)}
                                {claim.isVerifiable ? (
                                  <Badge className="bg-success/10 text-success border-success/20 text-[11px]">
                                    Verifiable Target
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-muted-foreground text-[11px]">
                                    Non-Verifiable (Subjective)
                                  </Badge>
                                )}
                              </div>

                              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                {claim.date && (
                                  <span className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {claim.date}
                                  </span>
                                )}
                                {claim.location && (
                                  <span className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {claim.location}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="pt-2">
                              <h3 className="text-base font-semibold text-foreground leading-snug">
                                {claim.normalizedText}
                              </h3>
                            </div>
                          </CardHeader>

                          <CardContent className="space-y-3 text-xs">
                            {/* Original excerpt quote */}
                            <div className="p-3 rounded-lg bg-navy-950/70 border border-border/40 space-y-1">
                              <span className="text-[11px] uppercase tracking-wider text-muted-foreground block font-mono">
                                Source Excerpt
                              </span>
                              <p className="italic text-foreground/80 leading-relaxed">
                                &ldquo;{claim.originalText}&rdquo;
                              </p>
                              {claim.context && (
                                <p className="text-muted-foreground text-[11px] pt-1">
                                  <strong className="text-foreground/70">Context: </strong>
                                  {claim.context}
                                </p>
                              )}
                            </div>

                            {/* Entities & Search Queries */}
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
                              {/* Entities involved */}
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-muted-foreground">Entities:</span>
                                {claim.entities.length > 0 ? (
                                  claim.entities.map((e, ei) => (
                                    <Badge key={ei} variant="secondary" className="text-[11px]">
                                      {e}
                                    </Badge>
                                  ))
                                ) : (
                                  <span className="text-muted-foreground italic">None noted</span>
                                )}
                              </div>

                              {/* Evidence-First Disclaimer */}
                              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                                <HelpCircle className="h-3 w-3 text-blue-accent" />
                                Verification pending evidence retrieval
                              </span>
                            </div>

                            {/* Suggested Search Queries */}
                            {claim.searchQueries.length > 0 && (
                              <div className="pt-2 border-t border-border/30 space-y-1.5">
                                <span className="text-[11px] uppercase tracking-wider text-muted-foreground flex items-center gap-1 font-mono">
                                  <Search className="h-3 w-3 text-blue-accent" />
                                  Suggested Evidence Search Queries
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {claim.searchQueries.map((query, qi) => (
                                    <button
                                      key={qi}
                                      type="button"
                                      onClick={() => copyQuery(query)}
                                      className="inline-flex items-center gap-1.5 rounded-md bg-navy-950/80 border border-border/60 hover:border-blue-accent/60 px-2.5 py-1 text-xs text-foreground/90 transition-colors group"
                                      title="Click to copy query"
                                    >
                                      <span className="font-mono text-[11px]">{query}</span>
                                      {copiedQuery === query ? (
                                        <Check className="h-3 w-3 text-success shrink-0" />
                                      ) : (
                                        <Copy className="h-3 w-3 text-muted-foreground group-hover:text-foreground shrink-0" />
                                      )}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                {/* 3. Evidence Discovery & Fact Check Engine (Day 4) */}
                <div className="space-y-4 pt-4 border-t border-border/40">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-blue-accent" />
                        <h2 className="text-xl font-bold tracking-tight text-foreground">
                          Evidence Discovery Engine
                        </h2>
                        <Badge className="bg-blue-accent/15 text-blue-accent border-blue-accent/30 text-xs font-mono">
                          Google Fact Check Tools API
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Cross-references individual claims against registered fact-checking organizations and official databases.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        disabled={retrievingEvidence}
                        onClick={() => handleDiscoverEvidence(Boolean(evidenceData))}
                        className="gap-2 bg-blue-accent hover:bg-blue-accent/90 text-navy-950 font-medium"
                      >
                        {retrievingEvidence ? (
                          <>
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                            <span>Querying Fact-Checks…</span>
                          </>
                        ) : evidenceData && evidenceData.totalEvidenceRetrieved > 0 ? (
                          <>
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span>Refresh Evidence</span>
                          </>
                        ) : (
                          <>
                            <Search className="h-3.5 w-3.5" />
                            <span>Discover Fact-Check Evidence</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Evidence Error Banner */}
                  {evidenceError && (
                    <div className="rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger flex items-start gap-3">
                      <XCircle className="h-5 w-5 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-semibold">Evidence Discovery Notice</p>
                        <p className="text-danger/90">{evidenceError}</p>
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => handleDiscoverEvidence(true)}
                          className="mt-2 text-xs border-danger/40 hover:bg-danger/20"
                        >
                          Retry Fact-Check Query
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Retrieving Spinner State */}
                  {retrievingEvidence && (
                    <Card className="bg-navy-900/60 border-blue-accent/40 text-center py-12 px-4 space-y-3">
                      <RefreshCw className="h-8 w-8 animate-spin text-blue-accent mx-auto" />
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-foreground">
                          Searching Google Fact Check Tools API…
                        </p>
                        <p className="text-xs text-muted-foreground max-w-md mx-auto">
                          Querying claims, matching verified claimant assertions, evaluating publisher ratings, and classifying directional relevance.
                        </p>
                      </div>
                    </Card>
                  )}

                  {/* Evidence Summary Stats Bar */}
                  {evidenceData && !retrievingEvidence && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="rounded-lg border border-border/50 bg-navy-900/60 p-3 space-y-1">
                        <span className="text-[11px] uppercase tracking-wider text-muted-foreground block font-mono">
                          Claims Evaluated
                        </span>
                        <span className="text-xl font-bold text-foreground">
                          {evidenceData.totalClaimsProcessed}
                        </span>
                      </div>
                      <div className="rounded-lg border border-border/50 bg-navy-900/60 p-3 space-y-1">
                        <span className="text-[11px] uppercase tracking-wider text-muted-foreground block font-mono">
                          Total Fact-Checks
                        </span>
                        <span className="text-xl font-bold text-blue-accent">
                          {evidenceData.totalEvidenceRetrieved}
                        </span>
                      </div>
                      <div className="rounded-lg border border-border/50 bg-navy-900/60 p-3 space-y-1">
                        <span className="text-[11px] uppercase tracking-wider text-muted-foreground block font-mono">
                          Contradicting / Refuting
                        </span>
                        <span className="text-xl font-bold text-danger">
                          {
                            evidenceData.claimsEvidence.flatMap((c) => c.evidenceItems).filter(
                              (e) => e.evidenceType === "contradicting"
                            ).length
                          }
                        </span>
                      </div>
                      <div className="rounded-lg border border-border/50 bg-navy-900/60 p-3 space-y-1">
                        <span className="text-[11px] uppercase tracking-wider text-muted-foreground block font-mono">
                          Supporting / Confirming
                        </span>
                        <span className="text-xl font-bold text-success">
                          {
                            evidenceData.claimsEvidence.flatMap((c) => c.evidenceItems).filter(
                              (e) => e.evidenceType === "supporting"
                            ).length
                          }
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Empty state: Not yet retrieved */}
                  {!evidenceData && !retrievingEvidence && (
                    <Card className="bg-navy-900/40 border-border/60 text-center py-10 px-4">
                      <CardHeader className="space-y-2">
                        <div className="h-12 w-12 rounded-xl bg-blue-accent/10 border border-blue-accent/30 text-blue-accent mx-auto flex items-center justify-center">
                          <BookOpen className="h-6 w-6" />
                        </div>
                        <CardTitle className="text-lg">Fact-Check Discovery Ready</CardTitle>
                        <CardDescription className="max-w-md mx-auto text-xs text-muted-foreground">
                          Click below to search the Google Fact Check Tools API for registered claim reviews from trusted global newsrooms and independent fact-checkers.
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button
                          size="sm"
                          onClick={() => handleDiscoverEvidence(false)}
                          className="gap-2 bg-blue-accent hover:bg-blue-accent/90 text-navy-950 font-medium"
                        >
                          <Search className="h-3.5 w-3.5" />
                          <span>Search Fact Check Registries</span>
                        </Button>
                      </CardContent>
                    </Card>
                  )}

                  {/* Claims & Retrieved Fact Check Evidence Cards */}
                  {evidenceData && !retrievingEvidence && (
                    <div className="space-y-4">
                      {evidenceData.claimsEvidence.map((summary, idx) => (
                        <Card
                          key={summary.claimId || idx}
                          className="bg-navy-900/70 border-border/60 overflow-hidden"
                        >
                          <CardHeader className="pb-3 border-b border-border/40">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs text-blue-accent font-semibold">
                                  Claim #{idx + 1}
                                </span>
                                {summary.category && (
                                  <Badge variant="outline" className="text-[11px] border-border/70">
                                    {summary.category}
                                  </Badge>
                                )}
                              </div>
                              <div>
                                {summary.evidenceItems.length > 0 ? (
                                  <Badge className="bg-blue-accent/15 text-blue-accent border-blue-accent/30 text-xs">
                                    <CheckCircle2 className="h-3 w-3 mr-1" />
                                    {summary.evidenceItems.length} Fact-Check{summary.evidenceItems.length > 1 ? "s" : ""} Found
                                  </Badge>
                                ) : (
                                  <Badge className="bg-muted text-muted-foreground border-border text-xs">
                                    No Fact-Checks Catalogued
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <p className="text-sm font-medium text-foreground pt-1.5 leading-relaxed">
                              &ldquo;{summary.claimText}&rdquo;
                            </p>
                            {summary.normalizedText && summary.normalizedText !== summary.claimText && (
                              <p className="text-xs text-muted-foreground">
                                <span className="font-semibold text-foreground/80">Normalized Assertion:</span>{" "}
                                {summary.normalizedText}
                              </p>
                            )}
                          </CardHeader>

                          <CardContent className="pt-4 space-y-3">
                            {summary.evidenceItems.length === 0 ? (
                              <div className="rounded-lg border border-dashed border-border/60 bg-navy-950/40 p-5 text-center space-y-2">
                                <HelpCircle className="h-5 w-5 text-muted-foreground mx-auto" />
                                <p className="text-xs font-medium text-foreground/90">
                                  No matching articles in Google Fact Check registry
                                </p>
                                <p className="text-[11px] text-muted-foreground max-w-lg mx-auto leading-relaxed">
                                  Registered fact-checking organizations have not published an article evaluating this specific claim.{" "}
                                  <strong className="text-foreground/80">Note:</strong> Absence of a fact check does not mean this claim is true or false. Next, proceed to AI Verification Reasoning to generate a preliminary assessment marked <code className="text-foreground/80">unverified</code> pending human review.
                                </p>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {summary.evidenceItems.map((item, itemIdx) => {
                                  const itemKey = `${summary.claimId}-${itemIdx}`;
                                  const isExpanded = Boolean(expandedEvidence[itemKey]);

                                  return (
                                    <div
                                      key={item.id || itemIdx}
                                      className="rounded-lg border border-border/50 bg-navy-950/60 p-4 space-y-3 transition-colors hover:border-border/80"
                                    >
                                      {/* Top Row: Publisher, Classification Badge, Original Rating */}
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <Badge className="bg-navy-800 text-foreground border-border text-xs font-semibold">
                                            {item.sourceName}
                                          </Badge>
                                          {getEvidenceTypeBadge(item.evidenceType)}
                                        </div>

                                        {item.originalRating && (
                                          <div className="flex items-center gap-1.5 text-xs">
                                            <span className="text-muted-foreground text-[11px]">Publisher&apos;s Rating:</span>
                                            <Badge
                                              variant="outline"
                                              className="border-warning/40 text-warning bg-warning/5 font-mono text-[11px] font-semibold"
                                            >
                                              {item.originalRating}
                                            </Badge>
                                          </div>
                                        )}
                                      </div>

                                      {/* Article Title & Source Link */}
                                      <div className="space-y-1">
                                        <a
                                          href={item.sourceUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-sm font-semibold text-foreground hover:text-blue-accent transition-colors inline-flex items-center gap-1.5 group break-words"
                                        >
                                          <span>{item.title}</span>
                                          <ExternalLink className="h-3.5 w-3.5 text-blue-accent shrink-0 group-hover:translate-x-0.5 transition-transform" />
                                        </a>
                                        <p className="text-xs text-muted-foreground break-all">
                                          {item.sourceUrl}
                                        </p>
                                      </div>

                                      {/* Relevance Explanation */}
                                      <div className="rounded-md bg-navy-900/60 border border-border/30 p-2.5 text-xs text-foreground/90 space-y-1">
                                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono block">
                                          Relevance Explanation & Context
                                        </span>
                                        <p className="leading-relaxed">{item.relevanceExplanation}</p>
                                      </div>

                                      {/* Footer: Date & Expand Details Toggle */}
                                      <div className="flex items-center justify-between pt-1 text-[11px] text-muted-foreground border-t border-border/30">
                                        <div className="flex items-center gap-3">
                                          {item.publishedAt && (
                                            <span className="flex items-center gap-1">
                                              <Calendar className="h-3 w-3 text-muted-foreground" />
                                              {new Date(item.publishedAt).toLocaleDateString()}
                                            </span>
                                          )}
                                          <span>Retrieved: {new Date(item.retrievedAt).toLocaleDateString()}</span>
                                        </div>

                                        <button
                                          type="button"
                                          onClick={() =>
                                            setExpandedEvidence((prev) => ({
                                              ...prev,
                                              [itemKey]: !prev[itemKey],
                                            }))
                                          }
                                          className="inline-flex items-center gap-1 text-blue-accent hover:underline text-[11px]"
                                        >
                                          <span>{isExpanded ? "Hide Metadata" : "Inspect Metadata"}</span>
                                          {isExpanded ? (
                                            <ChevronUp className="h-3 w-3" />
                                          ) : (
                                            <ChevronDown className="h-3 w-3" />
                                          )}
                                        </button>
                                      </div>

                                      {/* Expandable Technical Metadata */}
                                      {isExpanded && (
                                        <div className="pt-2 text-[11px] font-mono text-muted-foreground bg-muted/70 dark:bg-black/20 p-2.5 rounded border border-border/40 space-y-1">
                                          <p>
                                            <span className="text-foreground/80">Canonical URL:</span>{" "}
                                            {(item.metadata.normalizedUrl as string) || item.sourceUrl}
                                          </p>
                                          <p>
                                            <span className="text-foreground/80">Claim Evaluated by Fact-Checker:</span>{" "}
                                            {(item.metadata.factCheckClaimText as string) || "N/A"}
                                          </p>
                                          {typeof item.metadata.relevanceScore === "number" && (
                                            <p>
                                              <span className="text-foreground/80">Confidence Alignment Score:</span>{" "}
                                              {item.metadata.relevanceScore}/100
                                            </p>
                                          )}
                                          <p>
                                            <span className="text-foreground/80">Retrieval Provider:</span> Google Fact Check Tools API
                                          </p>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {/* 4-Tier Verdict Framework Callout */}
                  <div className="rounded-xl border border-blue-accent/20 bg-blue-accent/5 p-4 text-xs space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-foreground">
                      <Scale className="h-4 w-4 text-blue-accent" />
                      <span>TruthLens AI 4-Tier Verification Framework</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-muted-foreground pt-1">
                      <div className="rounded bg-navy-950/60 p-2.5 border border-border/40">
                        <p className="font-semibold text-foreground/90">1. Publisher&apos;s Original Rating</p>
                        <p className="text-[11px] mt-0.5">Assigned by the external reporting organization (e.g. PolitiFact, FactCheck.org). Preserved without modification.</p>
                      </div>
                      <div className="rounded bg-navy-950/60 p-2.5 border border-border/40">
                        <p className="font-semibold text-foreground/90">2. Evidence Classification</p>
                        <p className="text-[11px] mt-0.5">Determines whether the third-party source supports, contradicts, or provides contextual background for this specific claim.</p>
                      </div>
                      <div className="rounded bg-navy-950/60 p-2.5 border border-border/40">
                        <p className="font-semibold text-foreground/90">3. AI Verification Synthesis</p>
                        <p className="text-[11px] mt-0.5">Multi-evidence synthesis model that aggregates all retrieved sources to compute calibrated confidence and transparent explanations.</p>
                      </div>
                      <div className="rounded bg-navy-950/60 p-2.5 border border-border/40">
                        <p className="font-semibold text-foreground/90">4. Human Editorial Verdict</p>
                        <p className="text-[11px] mt-0.5">Independent judgment rendered by platform moderators and administrators in the Admin Review workspace.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. AI Verification Reasoning & Preliminary Assessment (Day 5) */}
                <div className="space-y-4 pt-4 border-t border-border/40">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <FileCheck2 className="h-5 w-5 text-blue-accent" />
                        <h2 className="text-xl font-bold tracking-tight text-foreground">
                          AI Verification Reasoning &amp; Synthesis
                        </h2>
                        <Badge className="bg-blue-accent/15 text-blue-accent border-blue-accent/30 text-xs font-mono">
                          {verificationData?.report?.modelUsed || "Gemini Reasoning"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Evidence-grounded multi-source reasoning, contradictory citation audit, and preliminary verdict generation.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        disabled={verifying}
                        onClick={() => handleRunVerification(Boolean(verificationData))}
                        className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium shadow-sm"
                      >
                        {verifying ? (
                          <>
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                            <span>Synthesizing Reasoning…</span>
                          </>
                        ) : verificationData ? (
                          <>
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span>Re-Run Verification</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Run AI Verification</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Mandatory Human Review Pending Notice Banner */}
                  <div className="rounded-xl border border-warning/30 bg-warning/10 p-4 text-xs text-foreground flex items-start gap-3">
                    <ShieldAlert className="h-5 w-5 text-warning shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-warning text-sm">
                          AI-Generated Preliminary Assessment. Pending Human Review.
                        </span>
                        <Badge variant="outline" className="text-[10px] uppercase border-warning/40 text-warning">
                          Advisory Only
                        </Badge>
                      </div>
                      <p className="text-muted-foreground leading-relaxed">
                        Verdicts, confidence scores, and reasoning summaries are computed by the Gemini verification engine grounded strictly in retrieved fact-checks and documentary evidence. To prevent unverified censorship or bias, these assessments remain preliminary until certified by human editorial review.
                      </p>
                    </div>
                  </div>

                  {/* Verification Error Banner */}
                  {verifyError && (
                    <div className="rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger flex items-start gap-3">
                      <XCircle className="h-5 w-5 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-semibold">Verification Engine Notice</p>
                        <p className="text-danger/90">{verifyError}</p>
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => handleRunVerification(true)}
                          className="mt-2 text-xs border-danger/40 hover:bg-danger/20"
                        >
                          Retry Verification Synthesis
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Verifying In Progress State */}
                  {verifying && (
                    <Card className="bg-navy-900/60 border-blue-accent/40 text-center py-12 px-4 space-y-3">
                      <RefreshCw className="h-8 w-8 animate-spin text-blue-accent mx-auto" />
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-foreground">
                          Synthesizing Evidence &amp; Generating Grounded Verdicts…
                        </p>
                        <p className="text-xs text-muted-foreground max-w-md mx-auto">
                          Evaluating evidence independence, clustering wire syndication, comparing supporting vs contradicting fact-checks, and constructing auditable citations.
                        </p>
                      </div>
                    </Card>
                  )}

                  {/* Verification Summary Counts Bar */}
                  {verificationData && !verifying && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                        <div className="rounded-lg border border-border/50 bg-navy-900/60 p-3 space-y-1">
                          <span className="text-[11px] uppercase tracking-wider text-muted-foreground block font-mono">
                            Total Evaluated
                          </span>
                          <span className="text-xl font-bold text-foreground">
                            {verificationData.report.totalClaims}
                          </span>
                        </div>
                        <div className="rounded-lg border border-success/30 bg-success/5 p-3 space-y-1">
                          <span className="text-[11px] uppercase tracking-wider text-success/80 block font-mono">
                            Verified
                          </span>
                          <span className="text-xl font-bold text-success">
                            {verificationData.report.counts.verified}
                          </span>
                        </div>
                        <div className="rounded-lg border border-danger/30 bg-danger/5 p-3 space-y-1">
                          <span className="text-[11px] uppercase tracking-wider text-danger/80 block font-mono">
                            False
                          </span>
                          <span className="text-xl font-bold text-danger">
                            {verificationData.report.counts.false}
                          </span>
                        </div>
                        <div className="rounded-lg border border-warning/30 bg-warning/5 p-3 space-y-1">
                          <span className="text-[11px] uppercase tracking-wider text-warning/80 block font-mono">
                            Misleading
                          </span>
                          <span className="text-xl font-bold text-warning">
                            {verificationData.report.counts.misleading}
                          </span>
                        </div>
                        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 space-y-1">
                          <span className="text-[11px] uppercase tracking-wider text-amber-400/80 block font-mono">
                            Partially True
                          </span>
                          <span className="text-xl font-bold text-amber-400">
                            {verificationData.report.counts.partially_true}
                          </span>
                        </div>
                        <div className="rounded-lg border border-border/50 bg-navy-900/60 p-3 space-y-1">
                          <span className="text-[11px] uppercase tracking-wider text-muted-foreground block font-mono">
                            Unverified
                          </span>
                          <span className="text-xl font-bold text-muted-foreground">
                            {verificationData.report.counts.unverified}
                          </span>
                        </div>
                      </div>

                      {/* Overall Synthesis Box */}
                      {verificationData.report.overallSynthesis && (
                        <div className="rounded-lg bg-navy-900/70 border border-border/60 p-4 space-y-1.5">
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span className="font-semibold uppercase tracking-wider font-mono text-foreground/90">
                              Executive Verification Synthesis
                            </span>
                            <span className="font-mono text-[11px]">
                              Generated: {new Date(verificationData.report.verifiedAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-foreground/90 leading-relaxed">
                            {verificationData.report.overallSynthesis}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px] text-muted-foreground border-t border-border/30">
                            <span>
                              <strong>Model:</strong> {verificationData.report.modelUsed}
                            </span>
                            <span>•</span>
                            <span>
                              <strong>Methodology:</strong> {verificationData.report.methodology}
                            </span>
                            {verificationData.cached && (
                              <>
                                <span>•</span>
                                <Badge variant="outline" className="text-[10px] font-mono py-0">
                                  Cached Assessment
                                </Badge>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Empty state: Not yet verified */}
                  {!verificationData && !verifying && (
                    <Card className="bg-navy-900/40 border-border/60 text-center py-10 px-4">
                      <CardHeader className="space-y-2">
                        <div className="h-12 w-12 rounded-xl bg-blue-accent/10 border border-blue-accent/30 text-blue-accent mx-auto flex items-center justify-center">
                          <Scale className="h-6 w-6" />
                        </div>
                        <CardTitle className="text-lg">AI Verification Synthesis Ready</CardTitle>
                        <CardDescription className="max-w-md mx-auto text-xs text-muted-foreground">
                          Synthesize retrieved fact-checks, examine source independence, audit contradictory evidence, and generate transparent preliminary verdicts for each claim.
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button
                          size="sm"
                          onClick={() => handleRunVerification(false)}
                          className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Generate Verification Synthesis</span>
                        </Button>
                      </CardContent>
                    </Card>
                  )}

                  {/* Claim-by-Claim Verification Assessment Cards */}
                  {verificationData && !verifying && (
                    <div className="space-y-4">
                      {verificationData.report.claimVerifications.map((item: ClaimVerificationResult, vIdx: number) => {
                        const matchingClaim = analysis?.claims.find((c) => c.id === item.claimId) || analysis?.claims[vIdx];
                        const isExpanded = Boolean(expandedClaimReport[item.claimId || `claim-${vIdx}`]);
                        const toggleExpand = () => {
                          const k = item.claimId || `claim-${vIdx}`;
                          setExpandedClaimReport((prev) => ({ ...prev, [k]: !prev[k] }));
                        };

                        return (
                          <Card
                            key={item.claimId || vIdx}
                            className="bg-navy-900/70 border-border/60 overflow-hidden space-y-0"
                          >
                            <CardHeader className="pb-3 border-b border-border/40 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs text-blue-accent font-semibold">
                                    Claim #{vIdx + 1}
                                  </span>
                                  {matchingClaim?.category && (
                                    <Badge variant="outline" className="text-[11px] border-border/70">
                                      {matchingClaim.category}
                                    </Badge>
                                  )}
                                  {getVerdictBadge(item.verdict)}
                                </div>

                                {/* Confidence Score Meter */}
                                <div className="flex items-center gap-2 text-xs">
                                  <span className="text-muted-foreground text-[11px]">Model Confidence:</span>
                                  <div className="flex items-center gap-1.5">
                                    <div className="w-16 h-2 rounded-full bg-navy-950 overflow-hidden border border-border/60">
                                      <div
                                        className={`h-full rounded-full ${
                                          item.confidence >= 75
                                            ? "bg-success"
                                            : item.confidence >= 45
                                            ? "bg-warning"
                                            : "bg-muted-foreground"
                                        }`}
                                        style={{ width: `${Math.max(item.confidence, 5)}%` }}
                                      />
                                    </div>
                                    <span className="font-mono font-semibold text-foreground text-xs">
                                      {item.confidence}%
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Claim Text */}
                              <div className="space-y-1 pt-1">
                                <h3 className="text-base font-semibold text-foreground leading-snug">
                                  {matchingClaim?.normalizedText || `Claim ${vIdx + 1}`}
                                </h3>
                                {matchingClaim?.originalText && matchingClaim.originalText !== matchingClaim.normalizedText && (
                                  <p className="text-xs text-muted-foreground italic">
                                    &ldquo;{matchingClaim.originalText}&rdquo;
                                  </p>
                                )}
                              </div>
                            </CardHeader>

                            <CardContent className="pt-4 space-y-4 text-xs">
                              {/* Primary Assessment Explanation */}
                              <div className="rounded-lg bg-navy-950/70 border border-border/40 p-3.5 space-y-1.5">
                                <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-mono block font-semibold">
                                  AI Verification Assessment
                                </span>
                                <p className="text-foreground/95 leading-relaxed text-xs">
                                  {item.explanation}
                                </p>
                              </div>

                              {/* Transparent Reasoning Summary */}
                              {item.reasoningSummary && (
                                <div className="p-3 rounded-lg bg-navy-950/40 border border-border/30 space-y-1">
                                  <span className="text-[10px] uppercase tracking-wider text-blue-accent font-mono block font-semibold">
                                    Reasoning Trail
                                  </span>
                                  <p className="text-muted-foreground text-[11px] leading-relaxed">
                                    {item.reasoningSummary}
                                  </p>
                                </div>
                              )}

                              {/* Cited Evidence Cards */}
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-mono font-semibold">
                                    Grounded Evidence Citations (
                                    {item.supportingEvidence.length +
                                      item.contradictingEvidence.length +
                                      item.contextualEvidence.length}
                                    )
                                  </span>
                                  <button
                                    type="button"
                                    onClick={toggleExpand}
                                    className="text-blue-accent hover:underline text-[11px] inline-flex items-center gap-1"
                                  >
                                    <span>{isExpanded ? "Collapse Details" : "Expand Limitations &amp; Nuances"}</span>
                                    {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                                  </button>
                                </div>

                                {item.supportingEvidence.length === 0 &&
                                item.contradictingEvidence.length === 0 &&
                                item.contextualEvidence.length === 0 ? (
                                  <div className="p-3 rounded-lg border border-dashed border-border/40 bg-navy-950/30 text-center text-muted-foreground text-[11px]">
                                    No direct fact-check registry articles were cited for this claim. Assessment is based on verifiable claim taxonomy and lack of corroborating evidence.
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                    {/* Supporting Citations */}
                                    {item.supportingEvidence.map((cit, cIdx) => (
                                      <div
                                        key={`sup-${cIdx}`}
                                        className="p-2.5 rounded-lg border border-success/30 bg-success/5 space-y-1"
                                      >
                                        <div className="flex items-center justify-between gap-2">
                                          <Badge className="bg-success/15 text-success border-success/30 text-[10px]">
                                            <CheckCircle2 className="h-3 w-3 mr-1" />
                                            Supporting
                                          </Badge>
                                          <span className="font-semibold text-foreground text-[11px] truncate">
                                            {cit.sourceName || "Verified Source"}
                                          </span>
                                        </div>
                                        <p className="text-muted-foreground text-[11px] leading-snug">
                                          {cit.relevanceExplanation}
                                        </p>
                                        <a
                                          href={cit.sourceUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-[11px] text-blue-accent hover:underline inline-flex items-center gap-1 pt-0.5 break-all"
                                        >
                                          <span>View Reference Article</span>
                                          <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                                        </a>
                                      </div>
                                    ))}

                                    {/* Contradicting Citations */}
                                    {item.contradictingEvidence.map((cit, cIdx) => (
                                      <div
                                        key={`con-${cIdx}`}
                                        className="p-2.5 rounded-lg border border-danger/30 bg-danger/5 space-y-1"
                                      >
                                        <div className="flex items-center justify-between gap-2">
                                          <Badge className="bg-danger/15 text-danger border-danger/30 text-[10px]">
                                            <XCircle className="h-3 w-3 mr-1" />
                                            Contradicting / Refuting
                                          </Badge>
                                          <span className="font-semibold text-foreground text-[11px] truncate">
                                            {cit.sourceName || "Fact-Check Publisher"}
                                          </span>
                                        </div>
                                        <p className="text-muted-foreground text-[11px] leading-snug">
                                          {cit.relevanceExplanation}
                                        </p>
                                        <a
                                          href={cit.sourceUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-[11px] text-blue-accent hover:underline inline-flex items-center gap-1 pt-0.5 break-all"
                                        >
                                          <span>View Refuting Article</span>
                                          <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                                        </a>
                                      </div>
                                    ))}

                                    {/* Contextual Citations */}
                                    {item.contextualEvidence.map((cit, cIdx) => (
                                      <div
                                        key={`ctx-${cIdx}`}
                                        className="p-2.5 rounded-lg border border-blue-accent/30 bg-blue-accent/5 space-y-1"
                                      >
                                        <div className="flex items-center justify-between gap-2">
                                          <Badge className="bg-blue-accent/15 text-blue-accent border-blue-accent/30 text-[10px]">
                                            <Info className="h-3 w-3 mr-1" />
                                            Contextual Reference
                                          </Badge>
                                          <span className="font-semibold text-foreground text-[11px] truncate">
                                            {cit.sourceName || "Background Report"}
                                          </span>
                                        </div>
                                        <p className="text-muted-foreground text-[11px] leading-snug">
                                          {cit.relevanceExplanation}
                                        </p>
                                        <a
                                          href={cit.sourceUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-[11px] text-blue-accent hover:underline inline-flex items-center gap-1 pt-0.5 break-all"
                                        >
                                          <span>View Background Source</span>
                                          <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                                        </a>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* Expandable Technical Details: Limitations & Missing Information */}
                              {isExpanded && (
                                <div className="pt-2 border-t border-border/30 space-y-3 font-mono text-[11px]">
                                  {item.limitations && item.limitations.length > 0 && (
                                    <div className="p-2.5 rounded bg-muted/70 dark:bg-black/20 border border-border/40 space-y-1">
                                      <span className="text-warning font-semibold block">
                                        Evidence Limitations &amp; Caveats:
                                      </span>
                                      <ul className="list-disc list-inside text-muted-foreground space-y-0.5 pl-1">
                                        {item.limitations.map((lim, lIdx) => (
                                          <li key={lIdx}>{lim}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}

                                  {item.missingInformation && item.missingInformation.length > 0 && (
                                    <div className="p-2.5 rounded bg-muted/70 dark:bg-black/20 border border-border/40 space-y-1">
                                      <span className="text-blue-accent font-semibold block">
                                        Information Gaps / Missing Context:
                                      </span>
                                      <ul className="list-disc list-inside text-muted-foreground space-y-0.5 pl-1">
                                        {item.missingInformation.map((gap, gIdx) => (
                                          <li key={gIdx}>{gap}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}

                                  <div className="text-[10px] text-muted-foreground pt-1 flex items-center justify-between">
                                    <span>Claim UUID: {item.claimId}</span>
                                    <span className={isHumanVerified ? "text-success font-semibold" : "text-warning"}>
                                      {isHumanVerified
                                        ? `Human Review: ${String(humanDecision).replace(/_/g, " ")}`
                                        : "Status: Pending Human Certification"}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 5. Overall Engine Assessment Card */}
                <Card className="bg-navy-900/60 border-border/60">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                      <Globe className="h-4 w-4 text-cyan-accent" />
                      Extraction Engine Assessment
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    <p className="text-foreground/90 leading-relaxed">
                      {analysis.overallAssessment.explanation}
                    </p>
                    <div className="rounded-lg bg-navy-950/50 border border-border/30 p-3 text-xs text-muted-foreground flex items-start gap-2">
                      <Shield className="h-4 w-4 text-blue-accent shrink-0 mt-0.5" />
                      <span>
                        <strong>Evidence-First Philosophy:</strong> TruthLens AI does not declare claims true or false during extraction. In the Evidence Discovery stage above, these individual claims and queries are cross-referenced against official fact-check registries.
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default function AnalyzePage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-navy-950 text-foreground flex items-center justify-center">
          <div className="py-24 text-center space-y-4">
            <RefreshCw className="h-8 w-8 animate-spin text-blue-accent mx-auto" />
            <p className="text-sm text-muted-foreground">
              Loading claim extraction engine…
            </p>
          </div>
        </div>
      }
    >
      <AnalyzeContent {...props} />
    </Suspense>
  );
}
