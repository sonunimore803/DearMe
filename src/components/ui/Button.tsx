"use client";

import { cn } from "@/lib/cn";

export function Button({
  children,
  className,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger" | "outline";
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-50",
        variant === "primary" && "bg-tg-accent text-white hover:brightness-110",
        variant === "ghost" && "hover:bg-tg-chip text-tg-fg",
        variant === "outline" && "border border-tg-border hover:bg-tg-chip",
        variant === "danger" && "bg-red-500 text-white hover:bg-red-600",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
