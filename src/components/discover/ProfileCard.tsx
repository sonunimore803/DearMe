"use client";

import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { ageFromDob } from "@/lib/age";
import { goalLabel } from "@/lib/format";
import { useAppStore, useMe } from "@/store/useAppStore";
import type { Profile } from "@/types";

export function ProfileCard({ profile }: { profile: Profile }) {
  const router = useRouter();
  const me = useMe();
  const likeProfile = useAppStore((s) => s.likeProfile);
  const likes = useAppStore((s) => s.likes);
  const liked = Boolean(me && likes.some((l) => l.fromId === me.id && l.toId === profile.id));

  async function connect() {
    const result = await likeProfile(profile.id);
    if (result.matched && result.conversationId) {
      router.push(`/chat/${result.conversationId}`);
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-tg-border bg-tg-sidebar shadow-sm">
      <button
        type="button"
        className="block w-full"
        onClick={() => router.push(`/people/${profile.id}`)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.photos[0]}
          alt={profile.displayName}
          className="h-56 w-full bg-tg-chip object-cover"
        />
      </button>
      <div className="space-y-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold">
              {profile.displayName}, {ageFromDob(profile.dob)}
            </h3>
            <p className="text-sm text-tg-muted">
              {profile.city} · {goalLabel[profile.goal]}
            </p>
          </div>
          {profile.showOnline && profile.isOnline ? (
            <span className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-400" title="Online" />
          ) : null}
        </div>
        <p className="line-clamp-2 text-sm text-tg-fg/90">{profile.bio}</p>
        <div className="flex flex-wrap gap-1">
          {profile.interests.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-tg-chip px-2 py-0.5 text-xs text-tg-muted"
            >
              {tag}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={connect}
          disabled={liked}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-tg-accent py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          <Heart className="h-4 w-4" fill={liked ? "currentColor" : "none"} />
          {liked ? "Connected" : "Connect"}
        </button>
      </div>
    </article>
  );
}
