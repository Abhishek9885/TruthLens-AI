"use client";

import { useState, Suspense } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardNavbar } from "@/components/dashboard/navbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-navy-950 flex relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 bg-grid-navy opacity-25" />

      {/* Sidebar */}
      <Suspense fallback={<aside className="hidden lg:block w-64 bg-navy-900 border-r border-border/50" />}>
        <DashboardSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      </Suspense>

      {/* Main content area */}
      <div className="flex-1 flex flex-col lg:pl-64 relative min-w-0">
        <Suspense fallback={<header className="h-16 border-b border-border/50 bg-navy-950/80" />}>
          <DashboardNavbar onMenuClick={() => setSidebarOpen(true)} />
        </Suspense>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Suspense fallback={null}>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}
