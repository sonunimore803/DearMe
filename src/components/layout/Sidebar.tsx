"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  Heart,
  MessageCircle,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";
import { formatLastSeen, formatTime } from "@/lib/format";
import { useAppStore, useMe } from "@/store/useAppStore";
import { applyTheme, useThemeStore } from "@/store/useThemeStore";

const nav = [
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/matches", label: "Matches", icon: Heart },
  { href: "/chat", label: "Chats", icon: MessageCircle },
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const me = useMe();
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const [q, setQ] = useState("");
  const conversations = useAppStore((s) => s.conversations);
  const messages = useAppStore((s) => s.messages);
  const otherParticipant = useAppStore((s) => s.otherParticipant);
  const session = useAppStore((s) => s.session);

  const chats = useMemo(() => {
    const query = q.trim().toLowerCase();
    return conversations
      .filter((c) => session && c.participantIds.includes(session.userId))
      .map((c) => {
        const other = otherParticipant(c);
        const last = [...messages]
          .filter((m) => m.conversationId === c.id)
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
          .at(-1);
        return { c, other, last };
      })
      .filter((row) => {
        if (!row.other) return false;
        if (!query) return true;
        return (
          row.other.displayName.toLowerCase().includes(query) ||
          (row.last?.text ?? "").toLowerCase().includes(query)
        );
      });
  }, [conversations, messages, otherParticipant, q, session]);

  if (!me) return null;

  function cycleTheme() {
    const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
    setTheme(next);
    applyTheme(next);
  }

  return (
    <aside className="flex h-full w-full flex-col border-r border-tg-border bg-tg-sidebar">
      <div className="flex items-center gap-3 px-3 py-3">
        <Avatar
          src={me.photos[0]}
          name={me.displayName}
          online={me.isOnline}
          showOnline={me.showOnline}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{me.displayName}</p>
          <p className="truncate text-xs text-tg-muted">DearMe · 100% free</p>
        </div>
        <button
          type="button"
          onClick={cycleTheme}
          className="rounded-lg p-2 text-tg-muted hover:bg-tg-chip"
          title={`Theme: ${theme}`}
        >
          {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
        </button>
      </div>

      <div className="px-3 pb-2">
        <div className="flex items-center gap-2 rounded-xl bg-tg-input px-3 py-2">
          <Search className="h-4 w-4 text-tg-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            className="w-full bg-transparent text-sm outline-none placeholder:text-tg-muted"
          />
        </div>
      </div>

      <nav className="hidden gap-1 px-2 pb-2 md:flex">
        {nav.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <button
              key={item.href}
              type="button"
              onClick={() => router.push(item.href)}
              className={cn(
                "flex flex-1 flex-col items-center rounded-xl py-2 text-[11px]",
                active ? "bg-tg-chip text-tg-accent" : "text-tg-muted hover:bg-tg-chip",
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {chats.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-tg-muted">
            No chats yet. Connect with someone in Discover.
          </p>
        ) : (
          chats.map(({ c, other, last }) => {
            if (!other) return null;
            const active = pathname === `/chat/${c.id}`;
            const unread =
              last && last.senderId !== me.id && last.status !== "read";
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => router.push(`/chat/${c.id}`)}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-tg-chip",
                  active && "bg-tg-chip",
                )}
              >
                <Avatar
                  src={other.photos[0]}
                  name={other.displayName}
                  online={other.isOnline}
                  showOnline={other.showOnline}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{other.displayName}</span>
                    {last ? (
                      <span className="shrink-0 text-[11px] text-tg-muted">
                        {formatTime(last.createdAt)}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm text-tg-muted">
                      {last?.imageUrl ? "Photo" : last?.text || formatLastSeen(other.lastSeen, other.showOnline && other.isOnline)}
                    </p>
                    {unread ? (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-tg-accent" />
                    ) : null}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
