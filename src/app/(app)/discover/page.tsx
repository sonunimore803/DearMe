"use client";

import { useMemo, useState } from "react";
import { ProfileCard } from "@/components/discover/ProfileCard";
import { useAppStore, useMe } from "@/store/useAppStore";
import type { Gender } from "@/types";

export default function DiscoverPage() {
  const me = useMe();
  const updateProfile = useAppStore((s) => s.updateProfile);
  const discoverProfiles = useAppStore((s) => s.discoverProfiles);
  const [gender, setGender] = useState<Gender | "all">("all");
  const profiles = discoverProfiles();

  const filtered = useMemo(() => {
    if (gender === "all") return profiles;
    return profiles.filter((p) => p.gender === gender);
  }, [gender, profiles]);

  if (!me) return null;

  return (
    <div className="flex h-full flex-col bg-tg-bg pb-16 md:pb-0">
      <div className="border-b border-tg-border bg-tg-sidebar px-4 py-3">
        <h1 className="text-lg font-semibold">Discover</h1>
        <p className="text-sm text-tg-muted">Find singles 18+ and tap Connect.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["all", "woman", "man", "nonbinary"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGender(g)}
              className={`rounded-full px-3 py-1 text-sm ${gender === g ? "bg-tg-accent text-white" : "bg-tg-chip text-tg-muted"}`}
            >
              {g === "all" ? "All" : g === "nonbinary" ? "Non-binary" : g[0].toUpperCase() + g.slice(1)}
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-3 text-sm">
          <label className="flex items-center gap-2">
            Age
            <input
              type="number"
              min={18}
              max={99}
              value={me.preferences.ageMin}
              onChange={(e) =>
                updateProfile({
                  preferences: {
                    ...me.preferences,
                    ageMin: Math.max(18, Number(e.target.value) || 18),
                  },
                })
              }
              className="w-16 rounded-lg border border-tg-border bg-tg-input px-2 py-1"
            />
            –
            <input
              type="number"
              min={18}
              max={99}
              value={me.preferences.ageMax}
              onChange={(e) =>
                updateProfile({
                  preferences: {
                    ...me.preferences,
                    ageMax: Math.max(18, Number(e.target.value) || 18),
                  },
                })
              }
              className="w-16 rounded-lg border border-tg-border bg-tg-input px-2 py-1"
            />
          </label>
        </div>
      </div>
      <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((p) => (
          <ProfileCard key={p.id} profile={p} />
        ))}
        {filtered.length === 0 ? (
          <p className="col-span-full py-12 text-center text-tg-muted">
            No profiles match those filters.
          </p>
        ) : null}
      </div>
    </div>
  );
}
