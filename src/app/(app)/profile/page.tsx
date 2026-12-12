"use client";

import { useState } from "react";
import Link from "next/link";
import { ImagePlus, Settings, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { fileToDataUrl } from "@/lib/image";
import { goalLabel } from "@/lib/format";
import { useMe, useAppStore } from "@/store/useAppStore";
import type { Goal, Profile } from "@/types";

const interestOptions = [
  "Hiking",
  "Coffee",
  "Music",
  "Cooking",
  "Travel",
  "Yoga",
  "Film",
  "Books",
  "Dancing",
  "Photography",
];

export default function ProfilePage() {
  const me = useMe();
  const updateProfile = useAppStore((s) => s.updateProfile);
  const addPhoto = useAppStore((s) => s.addPhoto);
  const removePhoto = useAppStore((s) => s.removePhoto);
  const [saved, setSaved] = useState(false);

  if (!me) return null;

  function save(patch: Partial<Profile>) {
    updateProfile(patch);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1200);
  }

  async function onPhoto(file?: File) {
    if (!file) return;
    addPhoto(await fileToDataUrl(file));
  }

  return (
    <div className="h-full overflow-y-auto bg-tg-bg p-4 pb-20 md:pb-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Your profile</h1>
          <p className="text-sm text-tg-muted">
            Photos, bio, and what you’re looking for. Always free.
          </p>
        </div>
        <Link href="/settings" className="rounded-xl p-2 hover:bg-tg-chip">
          <Settings className="h-5 w-5" />
        </Link>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2">
        {me.photos.map((src, i) => (
          <div key={src + i} className="relative h-28 w-28 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="h-28 w-28 rounded-2xl object-cover" />
            <button
              type="button"
              className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"
              onClick={() => removePhoto(i)}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {me.photos.length < 6 ? (
          <label className="flex h-28 w-28 shrink-0 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-tg-border text-tg-muted">
            <ImagePlus className="h-6 w-6" />
            <span className="text-xs">Add</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onPhoto(e.target.files?.[0])}
            />
          </label>
        ) : null}
      </div>
      <div className="mt-4 max-w-lg space-y-3">
        <Input
          value={me.displayName}
          onChange={(e) => save({ displayName: e.target.value })}
        />
        <Input
          value={me.city}
          onChange={(e) => save({ city: e.target.value })}
          placeholder="City"
        />
        <textarea
          value={me.bio}
          onChange={(e) => save({ bio: e.target.value })}
          placeholder="Bio"
          className="h-28 w-full rounded-xl border border-tg-border bg-tg-input px-3 py-2 text-sm outline-none"
        />
        <select
          value={me.goal}
          onChange={(e) => save({ goal: e.target.value as Goal })}
          className="w-full rounded-xl border border-tg-border bg-tg-input px-3 py-2.5 text-sm"
        >
          {Object.entries(goalLabel).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap gap-2">
          {interestOptions.map((tag) => {
            const on = me.interests.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() =>
                  save({
                    interests: on
                      ? me.interests.filter((t) => t !== tag)
                      : [...me.interests, tag],
                  })
                }
                className={`rounded-full px-3 py-1 text-sm ${on ? "bg-tg-accent text-white" : "bg-tg-chip text-tg-muted"}`}
              >
                {tag}
              </button>
            );
          })}
        </div>
        {saved ? <p className="text-sm text-emerald-400">Saved</p> : null}
        <Button type="button" variant="outline" disabled>
          Profile live
        </Button>
      </div>
    </div>
  );
}
