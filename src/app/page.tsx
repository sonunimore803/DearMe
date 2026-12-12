"use client";

import Link from "next/link";
import { Heart, MessageCircle, ShieldCheck } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

export default function Home() {
  const session = useAppStore((s) => s.session);

  return (
    <div className="min-h-dvh bg-tg-bg text-tg-fg">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2 text-xl font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-tg-accent text-white">
            D
          </span>
          DearMe
        </div>
        <Link
          href={session ? "/discover" : "/login"}
          className="rounded-xl bg-tg-accent px-4 py-2 text-sm font-medium text-white"
        >
          {session ? "Open app" : "Log in"}
        </Link>
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-16 pt-8">
        <p className="mb-4 inline-flex rounded-full bg-tg-chip px-3 py-1 text-xs font-medium text-tg-muted">
          18+ only · 100% free · no subscriptions
        </p>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-6xl">
          Meet singles. Chat like Telegram. Stay 100% free.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-tg-muted">
          DearMe is a dating and real-time messaging app for adults. Discover
          people nearby in spirit, connect instantly, and talk in a clean chat
          built for conversation—not paywalls.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/signup"
            className="rounded-xl bg-tg-accent px-5 py-3 font-medium text-white"
          >
            Create a free account
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-tg-border px-5 py-3 font-medium"
          >
            I already have an account
          </Link>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Heart,
              title: "Partner finder",
              body: "Filter by gender and age, then Connect. Mutual interest opens a chat.",
            },
            {
              icon: MessageCircle,
              title: "Realtime chat",
              body: "Sidebar, bubbles, timestamps, read receipts, and image sharing.",
            },
            {
              icon: ShieldCheck,
              title: "Safety tools",
              body: "Report, block, hide your profile, and control online visibility.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-tg-border bg-tg-sidebar p-5"
            >
              <item.icon className="mb-3 h-6 w-6 text-tg-accent" />
              <h2 className="font-semibold">{item.title}</h2>
              <p className="mt-1 text-sm text-tg-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
