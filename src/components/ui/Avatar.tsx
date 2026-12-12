"use client";

import { cn } from "@/lib/cn";

export function Avatar({
  src,
  name,
  size = "md",
  online,
  showOnline,
}: {
  src?: string;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  online?: boolean;
  showOnline?: boolean;
}) {
  const dim = {
    sm: "h-9 w-9 text-xs",
    md: "h-12 w-12 text-sm",
    lg: "h-16 w-16 text-lg",
    xl: "h-24 w-24 text-2xl",
  }[size];
  const initial = name.slice(0, 1).toUpperCase();

  return (
    <div className={cn("relative shrink-0", dim)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name}
          className="h-full w-full rounded-full object-cover bg-tg-chip"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center rounded-full bg-tg-accent font-semibold text-white">
          {initial}
        </div>
      )}
      {showOnline && online ? (
        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-tg-sidebar bg-emerald-400" />
      ) : null}
    </div>
  );
}
