"use client";

import { useParams } from "next/navigation";
import { ChatWindow } from "@/components/chat/ChatWindow";

export default function ChatThreadPage() {
  const params = useParams<{ id: string }>();
  return (
    <div className="relative h-full chat-wallpaper">
      <ChatWindow conversationId={params.id} />
    </div>
  );
}
