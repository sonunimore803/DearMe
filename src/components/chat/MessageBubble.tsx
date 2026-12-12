"use client";

import { Check, CheckCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/format";
import type { Message } from "@/types";

export function MessageBubble({
  message,
  mine,
}: {
  message: Message;
  mine: boolean;
}) {
  return (
    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[78%] rounded-2xl px-3 py-1.5 shadow-sm",
          mine
            ? "rounded-br-md bg-tg-out text-tg-fg"
            : "rounded-bl-md bg-tg-in text-tg-fg",
        )}
      >
        {message.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={message.imageUrl}
            alt=""
            className="mb-1 max-h-56 w-full rounded-xl object-cover"
          />
        ) : null}
        {message.text ? (
          <p className="whitespace-pre-wrap text-[15px] leading-snug">{message.text}</p>
        ) : null}
        <div className="mt-0.5 flex items-center justify-end gap-1 text-[11px] text-tg-muted">
          <span>{formatTime(message.createdAt)}</span>
          {mine ? (
            message.status === "sent" ? (
              <Check className="h-3.5 w-3.5 opacity-70" />
            ) : (
              <CheckCheck
                className={cn(
                  "h-3.5 w-3.5",
                  message.status === "read" ? "text-sky-400" : "opacity-70",
                )}
              />
            )
          ) : null}
        </div>
      </div>
    </div>
  );
}
