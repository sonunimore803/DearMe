"use client";

import { MessageCircle } from "lucide-react";

export default function ChatIndexPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center bg-tg-chat text-tg-muted">
      <MessageCircle className="mb-3 h-12 w-12 opacity-50" />
      <p>Select a chat to start messaging</p>
    </div>
  );
}
