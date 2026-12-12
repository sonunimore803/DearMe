"use client";

import { useRouter } from "next/navigation";
import { ageFromDob } from "@/lib/age";
import { useAppStore, useMe } from "@/store/useAppStore";

export default function MatchesPage() {
  const router = useRouter();
  const me = useMe();
  const matches = useAppStore((s) => s.matches);
  const profiles = useAppStore((s) => s.profiles);
  const conversations = useAppStore((s) => s.conversations);
  const likes = useAppStore((s) => s.likes);

  if (!me) return null;

  const mine = matches.filter((m) => m.userA === me.id || m.userB === me.id);
  const incoming = likes.filter(
    (l) =>
      l.toId === me.id &&
      !likes.some((x) => x.fromId === me.id && x.toId === l.fromId) &&
      !mine.some(
        (m) =>
          (m.userA === l.fromId && m.userB === me.id) ||
          (m.userB === l.fromId && m.userA === me.id),
      ),
  );

  return (
    <div className="h-full overflow-y-auto bg-tg-bg p-4 pb-20 md:pb-4">
      <h1 className="text-lg font-semibold">Matches</h1>
      <p className="mb-4 text-sm text-tg-muted">People you connected with.</p>
      {incoming.length > 0 ? (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-medium text-tg-muted">Likes you</h2>
          <div className="flex gap-3 overflow-x-auto">
            {incoming.map((like) => {
              const p = profiles.find((x) => x.id === like.fromId);
              if (!p) return null;
              return (
                <button
                  key={like.id}
                  type="button"
                  onClick={() => router.push(`/people/${p.id}`)}
                  className="w-28 shrink-0"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.photos[0]}
                    alt=""
                    className="h-28 w-28 rounded-2xl object-cover"
                  />
                  <p className="mt-1 truncate text-sm">{p.displayName}</p>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {mine.map((m) => {
          const otherId = m.userA === me.id ? m.userB : m.userA;
          const p = profiles.find((x) => x.id === otherId);
          const conv = conversations.find((c) => c.matchId === m.id);
          if (!p) return null;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => conv && router.push(`/chat/${conv.id}`)}
              className="flex items-center gap-3 rounded-2xl border border-tg-border bg-tg-sidebar p-3 text-left"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.photos[0]}
                alt=""
                className="h-14 w-14 rounded-full object-cover"
              />
              <div>
                <p className="font-medium">
                  {p.displayName}, {ageFromDob(p.dob)}
                </p>
                <p className="text-sm text-tg-muted">{p.city}</p>
              </div>
            </button>
          );
        })}
        {mine.length === 0 ? (
          <p className="text-sm text-tg-muted">No matches yet — visit Discover.</p>
        ) : null}
      </div>
    </div>
  );
}
