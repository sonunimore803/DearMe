"use client";

import { useParams, useRouter } from "next/navigation";
import { Flag, Heart, ShieldOff } from "lucide-react";
import { ageFromDob } from "@/lib/age";
import { genderLabel, goalLabel } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { useAppStore, useMe } from "@/store/useAppStore";
import { useState } from "react";

export default function PersonPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const me = useMe();
  const profile = useAppStore((s) => s.profiles.find((p) => p.id === id));
  const likeProfile = useAppStore((s) => s.likeProfile);
  const blockUser = useAppStore((s) => s.blockUser);
  const reportUser = useAppStore((s) => s.reportUser);
  const likes = useAppStore((s) => s.likes);
  const [photo, setPhoto] = useState(0);
  const [report, setReport] = useState(false);

  if (!me || !profile) {
    return <p className="p-6 text-tg-muted">Profile not found.</p>;
  }

  const liked = likes.some((l) => l.fromId === me.id && l.toId === profile.id);

  return (
    <div className="h-full overflow-y-auto bg-tg-bg pb-20 md:pb-6">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.photos[photo] ?? profile.photos[0]}
          alt=""
          className="h-80 w-full object-cover"
        />
        {profile.photos.length > 1 ? (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1">
            {profile.photos.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPhoto(i)}
                className={`h-1.5 w-6 rounded-full ${i === photo ? "bg-white" : "bg-white/40"}`}
              />
            ))}
          </div>
        ) : null}
      </div>
      <div className="space-y-3 p-4">
        <h1 className="text-2xl font-semibold">
          {profile.displayName}, {ageFromDob(profile.dob)}
        </h1>
        <p className="text-tg-muted">
          {profile.city} · {genderLabel[profile.gender]} · {goalLabel[profile.goal]}
        </p>
        <p>{profile.bio}</p>
        <div className="flex flex-wrap gap-2">
          {profile.interests.map((t) => (
            <span key={t} className="rounded-full bg-tg-chip px-3 py-1 text-sm">
              {t}
            </span>
          ))}
        </div>
        {profile.id !== me.id ? (
          <div className="flex flex-wrap gap-2 pt-2">
            <Button
              onClick={async () => {
                const res = await likeProfile(profile.id);
                if (res.conversationId) router.push(`/chat/${res.conversationId}`);
              }}
              disabled={liked}
            >
              <Heart className="h-4 w-4" />
              {liked ? "Connected" : "Connect"}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                blockUser(profile.id);
                router.push("/discover");
              }}
            >
              <ShieldOff className="h-4 w-4" /> Block
            </Button>
            <Button variant="ghost" onClick={() => setReport(true)}>
              <Flag className="h-4 w-4" /> Report
            </Button>
          </div>
        ) : null}
      </div>
      {report ? (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-tg-sidebar p-4">
            <h2 className="font-semibold">Report {profile.displayName}</h2>
            <p className="mt-2 text-sm text-tg-muted">
              Reports are stored for moderation. This person will not be notified.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setReport(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  reportUser(profile.id, "User report", "");
                  setReport(false);
                }}
              >
                Submit
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
