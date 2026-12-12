export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDay(iso: string) {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function formatLastSeen(iso: string, online: boolean) {
  if (online) return "online";
  const then = new Date(iso).getTime();
  const mins = Math.round((Date.now() - then) / 60000);
  if (mins < 2) return "last seen just now";
  if (mins < 60) return `last seen ${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `last seen ${hours}h ago`;
  return `last seen ${new Date(iso).toLocaleDateString()}`;
}

export const genderLabel: Record<string, string> = {
  woman: "Woman",
  man: "Man",
  nonbinary: "Non-binary",
};

export const goalLabel: Record<string, string> = {
  "long-term": "Long-term",
  casual: "Casual dating",
  friendship: "Friendship",
  "figuring-out": "Figuring it out",
};
