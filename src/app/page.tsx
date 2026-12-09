import Link from "next/link";
import {
  Shield,
  Search,
  Globe,
  ArrowRight,
  Lock,
  Eye,
  ScanText,
  Scale,
  CheckCircle2,
  FileCheck2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { InteractivePipelinePreview } from "@/components/landing/interactive-pipeline-preview";
import { SecurityShowcaseTabs } from "@/components/landing/security-showcase-tabs";

const features = [
  {
    icon: Globe,
    title: "SSRF-Safe URL Extraction",
    description:
      "Extracts article text server-side with Cheerio while blocking localhost, private IP ranges, cloud metadata, and unsafe redirects.",
  },
  {
    icon: ScanText,
    title: "OCR & Private Image Storage",
    description:
      "Validates binary magic bytes (JPEG, PNG, WebP, GIF), extracts screenshot text with Tesseract.js, and serves images via short-lived signed URLs.",
  },
  {
    icon: Sparkles,
    title: "Gemini Claim Extraction",
    description:
      "Separates verifiable factual assertions from subjective opinions, tags key entities, and builds neutral search queries under strict Zod schemas.",
  },
  {
    icon: Search,
    title: "Fact-Check Evidence Discovery",
    description:
      "Queries the Google Fact Check Tools API, deduplicates canonical URLs, preserves publisher ratings, and classifies supporting vs. contradicting sources.",
  },
  {
    icon: Scale,
    title: "Evidence-Grounded Reasoning",
    description:
      "Generates claim-level preliminary assessments and strictly marks claims with zero retrieved evidence as unverified rather than guessing.",
  },
  {
    icon: Lock,
    title: "Human Review & Audit Trail",
    description:
      "Keeps AI assessments immutable while accredited reviewers certify final human verdicts behind an evidence-inspection gate and audit log.",
  },
];

const architectureHighlights = [
  { value: "3 Modes", label: "URL · Manual Text · OCR Image" },
  { value: "5 Verdicts", label: "Verified to Unverified States" },
  { value: "4 Decisions", label: "Approve · Flag · Reject · Evidence" },
  { value: "RLS + RBAC", label: "Server-Enforced Access & Logs" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-navy-950 text-foreground relative overflow-x-hidden">
      {/* Ambient grid + floating radial blobs */}
      <div className="pointer-events-none fixed inset-0 bg-grid-navy opacity-45" />
      <div className="pointer-events-none fixed -top-40 left-1/2 -translate-x-1/2 h-[480px] w-[780px] rounded-full bg-blue-accent/15 blur-[130px] animate-pulse-glow" />
      <div className="pointer-events-none fixed top-1/3 -right-32 h-[320px] w-[320px] rounded-full bg-cyan-accent/10 blur-[110px] animate-float-slow" />

      {/* Navigation */}
      <nav className="border-b border-border/50 bg-navy-950/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-blue-accent/15 border border-blue-accent/30 group-hover:scale-105 transition-transform">
                <Shield className="h-5 w-5 text-blue-glow" />
              </div>
              <span className="text-xl font-bold text-foreground tracking-tight">
                TruthLens<span className="text-blue-accent"> AI</span>
              </span>
            </Link>
            <div className="hidden md:flex items-center gap-8">
              <a
                href="#simulator"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Pipeline Demo
              </a>
              <a
                href="#features"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Capabilities
              </a>
              <a
                href="#how-it-works"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Workflow
              </a>
            </div>
            <div className="flex items-center gap-2.5 sm:gap-3">
              <ThemeToggle />
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="bg-blue-accent hover:bg-blue-accent/90 text-white shadow-md shadow-blue-accent/20">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-accent/30 bg-blue-accent/10 px-4 py-1.5 text-xs sm:text-sm text-blue-glow mb-8 animate-fade-up">
            <Eye className="h-3.5 w-3.5" />
            <span>AI-Assisted Election Information Verification</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground max-w-4xl mx-auto leading-[1.08] animate-fade-up">
            Verify Election Claims with{" "}
            <span className="bg-gradient-to-r from-blue-glow via-cyan-accent to-blue-accent bg-clip-text text-transparent">
              Evidence-Grounded
            </span>{" "}
            Precision
          </h1>

          <p className="mt-6 text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-fade-up">
            Submit news URLs, viral text, or screenshots. TruthLens AI extracts
            individual claims with Gemini, retrieves third-party reviews via the
            Google Fact Check API, and routes reports through human editorial certification.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up">
            <Link href="/register">
              <Button
                size="lg"
                className="gap-2 px-7 h-12 bg-blue-accent hover:bg-blue-accent/90 text-white shadow-lg shadow-blue-accent/25 hover:scale-[1.02] transition-transform"
              >
                Launch Verification Workspace
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button
                variant="outline"
                size="lg"
                className="px-7 h-12 border-border/70 bg-navy-900/60 hover:bg-navy-800 hover:scale-[1.02] transition-transform"
              >
                Sign In to Dashboard
              </Button>
            </Link>
          </div>

          {/* Interactive Dynamic Pipeline Showcase */}
          <ScrollReveal direction="scale" delayMs={120} className="mt-14 max-w-5xl mx-auto">
            <InteractivePipelinePreview />
          </ScrollReveal>
        </div>
      </section>

      {/* Architecture Highlights Strip */}
      <section className="relative border-y border-border/50 bg-navy-900/60 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {architectureHighlights.map((item, idx) => (
              <ScrollReveal key={item.label} delayMs={idx * 80} direction="up">
                <div className="text-center space-y-1.5">
                  <p className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-glow to-cyan-accent bg-clip-text text-transparent">
                    {item.value}
                  </p>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    {item.label}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
              Built for Transparent, Auditable Verification
            </h2>
            <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              Every stage separates extraction, evidence discovery, algorithmic
              reasoning, and final human accountability.
            </p>
          </ScrollReveal>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <ScrollReveal key={feature.title} delayMs={(idx % 3) * 90} direction="up">
                <SpotlightCard
                  className="group glass-card rounded-2xl border border-border/60 p-6 h-full hover:border-blue-accent/45"
                >
                  <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-blue-accent/15 border border-blue-accent/25 text-blue-glow mb-5 group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </SpotlightCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="relative py-24 border-t border-border/50 bg-navy-900/40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
              From Raw Content to Certified Review
            </h2>
            <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              A disciplined four-stage lifecycle where AI assists investigators
              without replacing human judgment.
            </p>
          </ScrollReveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                icon: FileCheck2,
                title: "Ingest",
                description:
                  "Submit public news URLs, raw text claims, or screenshots with SSRF, magic-byte, and OCR safeguards.",
              },
              {
                step: "02",
                icon: Sparkles,
                title: "Extract",
                description:
                  "Gemini isolates verifiable empirical claims from opinions, extracts entities, and builds neutral queries.",
              },
              {
                step: "03",
                icon: Search,
                title: "Verify",
                description:
                  "Fact Check Tools API evidence is deduplicated and synthesized into a preliminary claim-level report.",
              },
              {
                step: "04",
                icon: CheckCircle2,
                title: "Certify",
                description:
                  "Admins inspect evidence behind an inspection gate, record final human verdicts, and preserve audit logs.",
              },
            ].map((item, idx) => (
              <ScrollReveal key={item.step} delayMs={idx * 90} direction="up">
                <SpotlightCard
                  glowColor="rgba(34, 211, 238, 0.2)"
                  className="glass-card rounded-2xl border border-border/60 p-6 h-full text-left hover:border-cyan-accent/40"
                >
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-blue-accent/15 text-blue-glow border border-blue-accent/25">
                      STEP {item.step}
                    </span>
                    <item.icon className="h-5 w-5 text-blue-accent" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </SpotlightCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Security & Governance Showcase */}
      <section className="relative py-20 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <ScrollReveal className="text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
              Security &amp; Epistemic Guardrails Under the Hood
            </h2>
            <p className="mt-3 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              Inspect how TruthLens AI defends every stage—from URL fetching and image uploads to human certification.
            </p>
          </ScrollReveal>
          <ScrollReveal delayMs={100}>
            <SecurityShowcaseTabs />
          </ScrollReveal>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 border-t border-border/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="scale">
            <SpotlightCard
              tilt={false}
              className="glass-panel rounded-3xl p-8 sm:p-12 text-center"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
                Start Investigating Election Claims
              </h2>
              <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">
                Create an account to submit URLs, text, or screenshots and inspect
                evidence-backed verification reports in real time.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/register">
                  <Button
                    size="lg"
                    className="gap-2 px-8 h-12 bg-blue-accent hover:bg-blue-accent/90 text-white shadow-lg shadow-blue-accent/25 hover:scale-[1.02] transition-transform"
                  >
                    Create Free Account
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button
                    variant="outline"
                    size="lg"
                    className="px-8 h-12 border-border/70 bg-navy-900/60 hover:scale-[1.02] transition-transform"
                  >
                    Open Dashboard
                  </Button>
                </Link>
              </div>
            </SpotlightCard>
          </ScrollReveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-border/50 bg-navy-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-accent" />
              <span className="text-base font-bold text-foreground">
                TruthLens<span className="text-blue-accent"> AI</span>
              </span>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              AI-assisted prototype — preliminary assessments require human review before public certification.
            </p>
            <div className="flex items-center gap-5 text-xs text-muted-foreground">
              <Link href="/login" className="hover:text-foreground transition-colors">
                Sign In
              </Link>
              <Link href="/register" className="hover:text-foreground transition-colors">
                Register
              </Link>
              <Link href="/dashboard/submit" className="hover:text-foreground transition-colors">
                Submit
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
