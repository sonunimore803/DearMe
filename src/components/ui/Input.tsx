"use client";

import { cn } from "@/lib/cn";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-xl border border-tg-border bg-tg-input px-3 py-2.5 text-sm text-tg-fg outline-none placeholder:text-tg-muted focus:border-tg-accent",
        className,
      )}
      {...props}
    />
  );
}
