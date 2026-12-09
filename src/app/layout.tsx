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

const themeInitScript = `(function(){try{var t=localStorage.getItem('truthlens-theme');var r=document.documentElement;if(t==='light'){r.classList.remove('dark');r.style.colorScheme='light';}else{r.classList.add('dark');r.style.colorScheme='dark';}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <DynamicChrome />
        {children}
      </body>
    </html>
  );
}
