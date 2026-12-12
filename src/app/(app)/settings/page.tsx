"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useAppStore, useMe } from "@/store/useAppStore";
import { applyTheme, useThemeStore } from "@/store/useThemeStore";

export default function SettingsPage() {
  const router = useRouter();
  const me = useMe();
  const updateProfile = useAppStore((s) => s.updateProfile);
  const logout = useAppStore((s) => s.logout);
  const blocks = useAppStore((s) => s.blocks);
  const profiles = useAppStore((s) => s.profiles);
  const unblockUser = useAppStore((s) => s.unblockUser);
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);

  if (!me) return null;

  const blocked = blocks.filter((b) => b.blockerId === me.id);

  return (
    <div className="h-full overflow-y-auto bg-tg-bg p-4 pb-20 md:pb-6">
      <h1 className="text-lg font-semibold">Settings</h1>
      <p className="mb-4 text-sm text-tg-muted">Privacy, appearance, and account.</p>

      <section className="mb-4 rounded-2xl border border-tg-border bg-tg-sidebar p-4">
        <h2 className="mb-3 font-medium">Appearance</h2>
        <div className="flex gap-2">
          {(["light", "dark", "system"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTheme(t);
                applyTheme(t);
              }}
              className={`rounded-xl px-3 py-2 text-sm capitalize ${theme === t ? "bg-tg-accent text-white" : "bg-tg-chip"}`}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="mb-4 space-y-3 rounded-2xl border border-tg-border bg-tg-sidebar p-4">
        <h2 className="font-medium">Safety & visibility</h2>
        <label className="flex items-center justify-between gap-3 text-sm">
          Hide my profile from Discover
          <input
            type="checkbox"
            checked={me.hidden}
            onChange={(e) => updateProfile({ hidden: e.target.checked })}
          />
        </label>
        <label className="flex items-center justify-between gap-3 text-sm">
          Show when I’m online
          <input
            type="checkbox"
            checked={me.showOnline}
            onChange={(e) =>
              updateProfile({
                showOnline: e.target.checked,
                isOnline: e.target.checked ? true : me.isOnline,
              })
            }
          />
        </label>
      </section>

      <section className="mb-4 rounded-2xl border border-tg-border bg-tg-sidebar p-4">
        <h2 className="mb-2 font-medium">Blocked</h2>
        {blocked.length === 0 ? (
          <p className="text-sm text-tg-muted">You haven’t blocked anyone.</p>
        ) : (
          blocked.map((b) => {
            const p = profiles.find((x) => x.id === b.blockedId);
            return (
              <div
                key={b.id}
                className="flex items-center justify-between py-2 text-sm"
              >
                <span>{p?.displayName ?? "User"}</span>
                <button
                  type="button"
                  className="text-tg-accent"
                  onClick={() => unblockUser(b.blockedId)}
                >
                  Unblock
                </button>
              </div>
            );
          })
        )}
      </section>

      <Button
        variant="danger"
        onClick={() => {
          logout();
          router.replace("/");
        }}
      >
        Log out
      </Button>
    </div>
  );
}
