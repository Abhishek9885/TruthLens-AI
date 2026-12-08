"use client";

import { useEffect, useRef } from "react";

/**
 * Global interactive chrome mounted across all pages:
 * 1. Smooth top scroll progress bar tracking page scroll depth.
 * 2. GPU-accelerated cursor radial aura (updates CSS vars without React re-renders).
 */
export function DynamicChrome() {
  const auraRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId: number | null = null;
    let targetX = -1000;
    let targetY = -1000;
    let currentX = -1000;
    let currentY = -1000;

    const updateScrollProgress = () => {
      const bar = progressRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const tickAura = () => {
      const aura = auraRef.current;
      if (aura && targetX > -500) {
        currentX += (targetX - currentX) * 0.16;
        currentY += (targetY - currentY) * 0.16;
        aura.style.setProperty("--cursor-x", `${currentX}px`);
        aura.style.setProperty("--cursor-y", `${currentY}px`);
        aura.style.opacity = "1";
      }
      if (!prefersReduced && (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5)) {
        rafId = window.requestAnimationFrame(tickAura);
      } else {
        rafId = null;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReduced || e.pointerType === "touch") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (currentX < -500) {
        currentX = targetX;
        currentY = targetY;
      }
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tickAura);
      }
    };

    const handlePointerLeave = () => {
      if (auraRef.current) {
        auraRef.current.style.opacity = "0";
      }
    };

    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, []);

  return (
    <>
      {/* Top Scroll Progress Line */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent"
      >
        <div
          ref={progressRef}
          className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-blue-accent via-cyan-accent to-blue-glow transition-transform duration-75"
        />
      </div>

      {/* Global Cursor Spotlight Overlay */}
      <div
        ref={auraRef}
        aria-hidden="true"
        className="cursor-aura pointer-events-none fixed inset-0 z-10 opacity-0 transition-opacity duration-300"
      />
    </>
  );
}
