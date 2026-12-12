"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Flag,
  ImagePlus,
  MoreVertical,
  Send,
  ShieldOff,
} from "lucide-react";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { Avatar } from "@/components/ui/Avatar";
import { fileToDataUrl } from "@/lib/image";
import { formatDay, formatLastSeen } from "@/lib/format";
import { useAppStore, useMe } from "@/store/useAppStore";

export function ChatWindow({ conversationId }: { conversationId: string }) {
  const router = useRouter();
  const me = useMe();
  const conversations = useAppStore((s) => s.conversations);
  const profiles = useAppStore((s) => s.profiles);
  const allMessages = useAppStore((s) => s.messages);
  const blocks = useAppStore((s) => s.blocks);
  const sendMessage = useAppStore((s) => s.sendMessage);
  const markRead = useAppStore((s) => s.markRead);
  const blockUser = useAppStore((s) => s.blockUser);
  const reportUser = useAppStore((s) => s.reportUser);

  const conversation = useMemo(
    () => conversations.find((c) => c.id === conversationId),
    [conversations, conversationId],
  );

  const other = useMemo(() => {
    if (!me || !conversation) return undefined;
    const otherId = conversation.participantIds.find((id) => id !== me.id);
    return profiles.find((p) => p.id === otherId);
  }, [me, conversation, profiles]);

  const messages = useMemo(
    () =>
      allMessages
        .filter((m) => m.conversationId === conversationId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [allMessages, conversationId],
  );

  const isBlocked = useMemo(() => {
    if (!me || !other) return false;
    return blocks.some(
      (bl) =>
        (bl.blockerId === me.id && bl.blockedId === other.id) ||
        (bl.blockerId === other.id && bl.blockedId === me.id),
    );
  }, [me, other, blocks]);

  const [text, setText] = useState("");
  const [menu, setMenu] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState("Inappropriate behavior");
  const [details, setDetails] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (conversationId && me) {
      void markRead(conversationId);
    }
  }, [conversationId, messages.length, markRead, me]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [messages.length]);

  const grouped = useMemo(() => {
    const days: { day: string; items: typeof messages }[] = [];
    for (const m of messages) {
      const day = formatDay(m.createdAt);
      const last = days.at(-1);
      if (!last || last.day !== day) days.push({ day, items: [m] });
      else last.items.push(m);
    }
    return days;
  }, [messages]);

  async function onSend(e?: React.FormEvent) {
    e?.preventDefault();
    if (isBlocked) return;
    sendMessage(conversationId, text);
    setText("");
  }

  async function onImage(file: File | undefined) {
    if (!file || isBlocked) return;
    const url = await fileToDataUrl(file);
    sendMessage(conversationId, "", url);
  }

  if (!me || !conversation || !other) {
    return (
      <div className="flex h-full items-center justify-center text-tg-muted">
        Conversation not found.
      </div>
    );
  }

  const visible = other.showOnline && other.isOnline;

  return (
    <div className="flex h-full flex-col bg-tg-chat">
      <header className="flex items-center gap-3 border-b border-tg-border bg-tg-sidebar px-3 py-2">
        <button
          type="button"
          className="rounded-lg p-2 hover:bg-tg-chip md:hidden"
          onClick={() => router.push("/chat")}
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
          onClick={() => router.push(`/people/${other.id}`)}
        >
          <Avatar
            src={other.photos[0]}
            name={other.displayName}
            size="sm"
            online={other.isOnline}
            showOnline={other.showOnline}
          />
          <div className="min-w-0">
            <p className="truncate font-semibold">{other.displayName}</p>
            <p className="truncate text-xs text-tg-muted">
              {formatLastSeen(other.lastSeen, visible)}
            </p>
          </div>
        </button>
        <div className="relative">
          <button
            type="button"
            className="rounded-lg p-2 hover:bg-tg-chip"
            onClick={() => setMenu((v) => !v)}
          >
            <MoreVertical className="h-5 w-5" />
          </button>
          {menu ? (
            <div className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-xl border border-tg-border bg-tg-sidebar shadow-lg">
              <button
                type="button"
                className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-tg-chip"
                onClick={() => {
                  setMenu(false);
                  setReportOpen(true);
                }}
              >
                <Flag className="h-4 w-4" /> Report
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-tg-chip"
                onClick={() => {
                  blockUser(other.id);
                  setMenu(false);
                  router.push("/chat");
                }}
              >
                <ShieldOff className="h-4 w-4" /> Block
              </button>
            </div>
          ) : null}
        </div>
      </header>

      <div ref={scroller} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3 py-4">
        {grouped.map((g) => (
          <div key={g.day} className="space-y-2">
            <div className="flex justify-center">
              <span className="rounded-full bg-black/20 px-3 py-0.5 text-xs text-white">
                {g.day}
              </span>
            </div>
            {g.items.map((m) => (
              <MessageBubble key={m.id} message={m} mine={m.senderId === me.id} />
            ))}
          </div>
        ))}
      </div>

      {isBlocked ? (
        <div className="border-t border-tg-border bg-tg-sidebar px-4 py-3 text-center text-sm text-tg-muted">
          You can’t message this person because of a block.
        </div>
      ) : (
        <form
          onSubmit={onSend}
          className="flex items-end gap-2 border-t border-tg-border bg-tg-sidebar px-3 py-2"
        >
          <label className="cursor-pointer rounded-lg p-2 hover:bg-tg-chip">
            <ImagePlus className="h-5 w-5 text-tg-muted" />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onImage(e.target.files?.[0])}
            />
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Message"
            rows={1}
            className="max-h-32 min-h-10 flex-1 resize-none rounded-2xl bg-tg-input px-3 py-2 text-sm outline-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void onSend();
              }
            }}
          />
          <button
            type="submit"
            className="rounded-full bg-tg-accent p-2 text-white disabled:opacity-40"
            disabled={!text.trim()}
          >
            <Send className="h-5 w-5" />
          </button>
        </form>
      )}

      {reportOpen ? (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-tg-sidebar p-4 shadow-xl">
            <h2 className="text-lg font-semibold">Report {other.displayName}</h2>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-3 w-full rounded-xl border border-tg-border bg-tg-input px-3 py-2 text-sm"
            >
              <option>Inappropriate behavior</option>
              <option>Spam or scam</option>
              <option>Underage / safety concern</option>
              <option>Harassment</option>
            </select>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Optional details"
              className="mt-2 h-24 w-full rounded-xl border border-tg-border bg-tg-input px-3 py-2 text-sm outline-none"
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-xl px-3 py-2 text-sm hover:bg-tg-chip"
                onClick={() => setReportOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-xl bg-red-500 px-3 py-2 text-sm text-white"
                onClick={() => {
                  reportUser(other.id, reason, details);
                  setReportOpen(false);
                }}
              >
                Submit report
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
