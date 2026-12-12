"use client";

import { useEffect } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useAppStore } from "@/store/useAppStore";

export function RealtimeBridge() {
  const session = useAppStore((s) => s.session);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !session) return;

    const channel = supabase
      .channel(`dearme-messages-${session.userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const row = payload.new as {
            id: string;
            conversation_id: string;
            sender_id: string;
            body: string;
            image_url: string | null;
            created_at: string;
            status: "sent" | "delivered" | "read";
          };
          useAppStore.setState((s) => {
            if (s.messages.some((m) => m.id === row.id)) return s;
            return {
              messages: [
                ...s.messages,
                {
                  id: row.id,
                  conversationId: row.conversation_id,
                  senderId: row.sender_id,
                  text: row.body,
                  imageUrl: row.image_url ?? undefined,
                  createdAt: row.created_at,
                  status: row.status,
                },
              ],
            };
          });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [session]);

  return null;
}
