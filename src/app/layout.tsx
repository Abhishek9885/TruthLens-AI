import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { DynamicChrome } from "@/components/ui/dynamic-chrome";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TruthLens AI — Election Information Verification",
  description:
    "AI-Assisted Election Information Verification Platform. Detect misinformation, verify claims, and protect electoral integrity.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark`}
    >
      <body className="min-h-screen bg-background text-foreground antialiased">
        <DynamicChrome />
        {children}
      </body>
    </html>
  );
}
