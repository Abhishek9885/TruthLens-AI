"use client";

import Link from "next/link";
import { useState } from "react";
import { Shield, Mail, Lock, User, ArrowRight, Loader2, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthBrandPanel } from "@/components/auth/auth-brand-panel";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (signUpError) {
        if (signUpError.message.toLowerCase().includes("failed to fetch")) {
          setError(
            "Unable to reach the authentication server. Verify your network connection or Supabase project status."
          );
        } else {
          setError(signUpError.message);
        }
      } else {
        setSuccess(true);
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center p-6 relative overflow-hidden">
        <div className="pointer-events-none fixed inset-0 bg-grid-navy opacity-35" />
        <div className="max-w-md w-full text-center relative">
          <div className="flex items-center justify-center gap-2.5 mb-8">
            <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-blue-accent/15 border border-blue-accent/30">
              <Shield className="h-5 w-5 text-blue-glow" />
            </div>
            <span className="text-xl font-bold text-foreground">
              TruthLens<span className="text-blue-accent"> AI</span>
            </span>
          </div>
          <div className="glass-panel rounded-2xl p-8">
            <div className="flex items-center justify-center h-16 w-16 mx-auto rounded-full bg-success/15 border border-success/30 text-success mb-6">
              <Mail className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-3">
              Check your email
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We&apos;ve sent a confirmation link to{" "}
              <span className="font-medium text-foreground">{email}</span>.
              Click the link to activate your account.
            </p>
            <Link href="/login" className="block mt-6">
              <Button variant="outline" size="sm" className="w-full h-10 border-border/70">
                Back to Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-950 flex relative overflow-hidden">
      <AuthBrandPanel
        heading="Join the Electoral Verification Platform"
        description="Create an account to submit election-related URLs, claims, and screenshots, inspect fact-check evidence, and follow editorial reviews."
      />

      {/* Right form panel */}
      <div className="flex flex-1 flex-col justify-center p-6 sm:p-12 relative">
        <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-25 lg:hidden" />

        <div className="w-full max-w-md mx-auto relative">
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </Link>
            <ThemeToggle />
          </div>

          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-blue-accent/15 border border-blue-accent/30">
              <Shield className="h-5 w-5 text-blue-glow" />
            </div>
            <span className="text-xl font-bold text-foreground">
              TruthLens<span className="text-blue-accent"> AI</span>
            </span>
          </div>

          <SpotlightCard tilt={false} className="glass-panel rounded-2xl p-6 sm:p-8 animate-fade-up">
            <div className="mb-7">
              <h1 className="text-2xl font-bold text-foreground tracking-tight">
                Create your account
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Get started with TruthLens AI in seconds
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Full Name
                </Label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pl-10 h-11 bg-navy-900/90 border-border/70 focus-visible:border-blue-accent"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-11 bg-navy-900/90 border-border/70 focus-visible:border-blue-accent"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10 h-11 bg-navy-900/90 border-border/70 focus-visible:border-blue-accent"
                    minLength={6}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-xs sm:text-sm text-danger">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-11 gap-2 bg-blue-accent hover:bg-blue-accent/90 text-white font-semibold shadow-lg shadow-blue-accent/20"
                size="lg"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Creating account…</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-blue-glow hover:text-blue-accent font-medium"
              >
                Sign in
              </Link>
            </p>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
}
