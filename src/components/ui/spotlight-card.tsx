"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  tilt?: boolean;
  glowColor?: string;
}

/**
 * Interactive card surface that tracks pointer movement for a dynamic
 * radial spotlight glow and subtle 3D magnetic tilt.
 */
export function SpotlightCard({
  children,
  className,
  tilt = true,
  glowColor = "rgba(59, 130, 246, 0.22)",
  style,
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    el.style.setProperty("--spot-x", `${x}px`);
    el.style.setProperty("--spot-y", `${y}px`);
    el.style.setProperty("--spot-opacity", "1");

    if (tilt) {
      const px = (x / rect.width - 0.5) * 2;
      const py = (y / rect.height - 0.5) * 2;
      const rotateY = (px * 3.5).toFixed(2);
      const rotateX = (-py * 3.5).toFixed(2);
      el.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
    }
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--spot-opacity", "0");
    if (tilt) {
      el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)";
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        {
          "--spot-color": glowColor,
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        "spotlight-card relative overflow-hidden transition-transform duration-300 ease-out will-change-transform",
        className
      )}
      {...props}
    >
      <div className="spotlight-glow pointer-events-none absolute inset-0 transition-opacity duration-300" />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
