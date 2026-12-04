import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: React.ReactNode;
  variant?: "default" | "outline" | "sale" | "success" | "warning" | "danger";
  className?: string;
}) {
  const styles = {
    default: "bg-stone-900 text-stone-50",
    outline: "border border-stone-300 text-stone-700 bg-transparent",
    sale: "bg-stone-900 text-white",
    success: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border border-amber-200",
    danger: "bg-red-50 text-red-800 border border-red-200",
  }[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium tracking-wider uppercase",
        styles,
        className
      )}
    >
      {children}
    </span>
  );
}
