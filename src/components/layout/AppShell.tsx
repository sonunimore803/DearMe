"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Compass, Heart, MessageCircle, UserRound } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { cn } from "@/lib/cn";
import { useAppStore } from "@/store/useAppStore";

const mobileNav = [
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/matches", label: "Matches", icon: Heart },
  { href: "/chat", label: "Chats", icon: MessageCircle },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useAppStore((s) => s.hydrated);
  const session = useAppStore((s) => s.session);
  const inThread = pathname.startsWith("/chat/");

  useEffect(() => {
    if (!hydrated) return;
    if (!session) router.replace("/login");
  }, [hydrated, session, router]);

  if (!hydrated || !session) {
    return (
      <div className="flex h-dvh items-center justify-center bg-tg-bg text-tg-muted">
        Loading DearMe…
      </div>
    );
  }

  return (
    <div className="flex h-dvh bg-tg-bg text-tg-fg">
      <div
        className={cn(
          "h-full w-full shrink-0 md:block md:max-w-[380px]",
          inThread ? "hidden md:block" : pathname === "/chat" ? "block" : "hidden md:block",
        )}
      >
        <Sidebar />
      </div>
      <main
        className={cn(
          "relative min-w-0 flex-1",
          !inThread && pathname === "/chat" ? "hidden md:block" : "block",
        )}
      >
        {children}
      </main>
      <nav
        className={cn(
          "fixed inset-x-0 bottom-0 z-10 flex border-t border-tg-border bg-tg-sidebar md:hidden",
          inThread && "hidden",
        )}
      >
        {mobileNav.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <button
              key={item.href}
              type="button"
              onClick={() => router.push(item.href)}
              className={cn(
                "flex flex-1 flex-col items-center py-2 text-[11px]",
                active ? "text-tg-accent" : "text-tg-muted",
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
