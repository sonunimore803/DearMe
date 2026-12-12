"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { seedProfiles, starterMessages } from "@/data/seed";
import { ageFromDob, isAtLeast18 } from "@/lib/age";
import type {
  Block,
  Conversation,
  Gender,
  Like,
  Match,
  Message,
  Profile,
  Report,
  Session,
} from "@/types";

type SignupInput = {
  displayName: string;
  method: "email" | "phone";
  email?: string;
  phone?: string;
  password: string;
  dob: string;
  gender: Gender;
  city: string;
  confirmAdult: boolean;
};

type LoginInput = {
  identifier: string;
  password: string;
};

type State = {
  hydrated: boolean;
  session: Session | null;
  profiles: Profile[];
  likes: Like[];
  matches: Match[];
  conversations: Conversation[];
  messages: Message[];
  blocks: Block[];
  reports: Report[];
  setHydrated: () => void;
  signup: (input: SignupInput) => { ok: true } | { ok: false; error: string };
  login: (input: LoginInput) => { ok: true } | { ok: false; error: string };
  logout: () => void;
  currentUser: () => Profile | undefined;
  updateProfile: (patch: Partial<Profile>) => void;
  addPhoto: (dataUrl: string) => void;
  removePhoto: (index: number) => void;
  likeProfile: (toId: string) => { matched: boolean; conversationId?: string };
  discoverProfiles: () => Profile[];
  isBlockedEitherWay: (a: string, b: string) => boolean;
  blockUser: (userId: string) => void;
  unblockUser: (userId: string) => void;
  reportUser: (userId: string, reason: string, details: string) => void;
  conversationWith: (userId: string) => Conversation | undefined;
  sendMessage: (conversationId: string, text: string, imageUrl?: string) => void;
  markRead: (conversationId: string) => void;
  otherParticipant: (conversation: Conversation) => Profile | undefined;
};

function hashPassword(password: string) {
  return `local:${password}`;
}

export const useAppStore = create<State>()(
  persist(
    (set, get) => ({
      hydrated: false,
      session: null,
      profiles: seedProfiles,
      likes: [],
      matches: [],
      conversations: [],
      messages: [],
      blocks: [],
      reports: [],
      setHydrated: () => set({ hydrated: true }),
      currentUser: () => {
        const { session, profiles } = get();
        if (!session) return undefined;
        return profiles.find((p) => p.id === session.userId);
      },
      signup: (input) => {
        if (!input.confirmAdult) {
          return { ok: false, error: "You must confirm you are 18 or older." };
        }
        if (!isAtLeast18(input.dob)) {
          return { ok: false, error: "DearMe is strictly 18+. Date of birth did not pass verification." };
        }
        if (input.displayName.trim().length < 2) {
          return { ok: false, error: "Please enter your name." };
        }
        if (input.password.length < 6) {
          return { ok: false, error: "Password must be at least 6 characters." };
        }
        const identifier =
          input.method === "email" ? input.email?.trim().toLowerCase() : input.phone?.trim();
        if (!identifier) {
          return { ok: false, error: input.method === "email" ? "Email is required." : "Phone is required." };
        }
        if (input.method === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
          return { ok: false, error: "Enter a valid email address." };
        }
        if (input.method === "phone" && !/^\+?[0-9]{10,15}$/.test(identifier.replace(/[\s-]/g, ""))) {
          return { ok: false, error: "Enter a valid phone number with country code." };
        }
        const exists = get().profiles.some(
          (p) => p.email === identifier || p.phone === identifier,
        );
        if (exists) {
          return { ok: false, error: "An account with that email or phone already exists." };
        }
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const profile: Profile = {
          id,
          displayName: input.displayName.trim(),
          email: input.method === "email" ? identifier : undefined,
          phone: input.method === "phone" ? identifier : undefined,
          passwordHash: hashPassword(input.password),
          dob: input.dob,
          gender: input.gender,
          bio: "",
          city: input.city.trim() || "Anywhere",
          interests: [],
          goal: "figuring-out",
          photos: [
            `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(input.displayName)}&backgroundColor=b6e3f4,c0aede,d1d4f9`,
          ],
          hidden: false,
          showOnline: true,
          isOnline: true,
          lastSeen: now,
          preferences: { genders: ["woman", "man", "nonbinary"], ageMin: 18, ageMax: 45 },
        };
        set((s) => ({
          profiles: [...s.profiles, profile],
          session: { userId: id },
        }));
        return { ok: true };
      },
      login: ({ identifier, password }) => {
        const key = identifier.trim().toLowerCase();
        const profile = get().profiles.find(
          (p) =>
            p.email?.toLowerCase() === key ||
            p.phone === identifier.trim() ||
            p.phone === key,
        );
        if (!profile || profile.passwordHash !== hashPassword(password)) {
          return { ok: false, error: "Invalid email/phone or password." };
        }
        if (!isAtLeast18(profile.dob)) {
          return { ok: false, error: "This account does not meet the 18+ requirement." };
        }
        set((s) => ({
          session: { userId: profile.id },
          profiles: s.profiles.map((p) =>
            p.id === profile.id
              ? { ...p, isOnline: true, lastSeen: new Date().toISOString() }
              : p,
          ),
        }));
        return { ok: true };
      },
      logout: () => {
        const userId = get().session?.userId;
        set((s) => ({
          session: null,
          profiles: s.profiles.map((p) =>
            p.id === userId
              ? { ...p, isOnline: false, lastSeen: new Date().toISOString() }
              : p,
          ),
        }));
      },
      updateProfile: (patch) => {
        const userId = get().session?.userId;
        if (!userId) return;
        if (patch.dob && !isAtLeast18(patch.dob)) return;
        set((s) => ({
          profiles: s.profiles.map((p) => (p.id === userId ? { ...p, ...patch } : p)),
        }));
      },
      addPhoto: (dataUrl) => {
        const user = get().currentUser();
        if (!user || user.photos.length >= 6) return;
        get().updateProfile({ photos: [...user.photos, dataUrl] });
      },
      removePhoto: (index) => {
        const user = get().currentUser();
        if (!user) return;
        get().updateProfile({ photos: user.photos.filter((_, i) => i !== index) });
      },
      isBlockedEitherWay: (a, b) =>
        get().blocks.some(
          (bl) =>
            (bl.blockerId === a && bl.blockedId === b) ||
            (bl.blockerId === b && bl.blockedId === a),
        ),
      discoverProfiles: () => {
        const me = get().currentUser();
        if (!me) return [];
        const blocked = new Set(
          get()
            .blocks.filter((b) => b.blockerId === me.id || b.blockedId === me.id)
            .flatMap((b) => [b.blockerId, b.blockedId]),
        );
        return get().profiles.filter((p) => {
          if (p.id === me.id) return false;
          if (p.hidden) return false;
          if (blocked.has(p.id)) return false;
          if (!me.preferences.genders.includes(p.gender)) return false;
          const age = ageFromDob(p.dob);
          if (age < me.preferences.ageMin || age > me.preferences.ageMax) return false;
          return true;
        });
      },
      likeProfile: (toId) => {
        const me = get().currentUser();
        if (!me || toId === me.id) return { matched: false };
        if (get().isBlockedEitherWay(me.id, toId)) return { matched: false };
        const already = get().likes.find((l) => l.fromId === me.id && l.toId === toId);
        if (already) {
          const existingMatch = get().matches.find(
            (m) =>
              (m.userA === me.id && m.userB === toId) ||
              (m.userB === me.id && m.userA === toId),
          );
          const conv = existingMatch
            ? get().conversations.find((c) => c.matchId === existingMatch.id)
            : undefined;
          return { matched: Boolean(existingMatch), conversationId: conv?.id };
        }
        const like: Like = {
          id: crypto.randomUUID(),
          fromId: me.id,
          toId,
          createdAt: new Date().toISOString(),
        };
        const target = get().profiles.find((p) => p.id === toId);
        const theyLiked =
          Boolean(target?.seed) ||
          get().likes.some((l) => l.fromId === toId && l.toId === me.id);
        if (!theyLiked) {
          set((s) => ({ likes: [...s.likes, like] }));
          return { matched: false };
        }
        const match: Match = {
          id: crypto.randomUUID(),
          userA: me.id,
          userB: toId,
          createdAt: new Date().toISOString(),
        };
        const conversation: Conversation = {
          id: crypto.randomUUID(),
          matchId: match.id,
          participantIds: [me.id, toId],
          updatedAt: new Date().toISOString(),
        };
        const intro = starterMessages(conversation.id, toId);
        set((s) => ({
          likes: [...s.likes, like],
          matches: [...s.matches, match],
          conversations: [conversation, ...s.conversations],
          messages: [...s.messages, ...intro],
        }));
        return { matched: true, conversationId: conversation.id };
      },
      blockUser: (userId) => {
        const me = get().session?.userId;
        if (!me || userId === me) return;
        if (get().blocks.some((b) => b.blockerId === me && b.blockedId === userId)) return;
        const block: Block = {
          id: crypto.randomUUID(),
          blockerId: me,
          blockedId: userId,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ blocks: [...s.blocks, block] }));
      },
      unblockUser: (userId) => {
        const me = get().session?.userId;
        if (!me) return;
        set((s) => ({
          blocks: s.blocks.filter((b) => !(b.blockerId === me && b.blockedId === userId)),
        }));
      },
      reportUser: (userId, reason, details) => {
        const me = get().session?.userId;
        if (!me) return;
        const report: Report = {
          id: crypto.randomUUID(),
          reporterId: me,
          reportedId: userId,
          reason,
          details,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ reports: [...s.reports, report] }));
      },
      conversationWith: (userId) => {
        const me = get().session?.userId;
        if (!me) return undefined;
        return get().conversations.find(
          (c) => c.participantIds.includes(me) && c.participantIds.includes(userId),
        );
      },
      sendMessage: (conversationId, text, imageUrl) => {
        const me = get().session?.userId;
        if (!me) return;
        const trimmed = text.trim();
        if (!trimmed && !imageUrl) return;
        const message: Message = {
          id: crypto.randomUUID(),
          conversationId,
          senderId: me,
          text: trimmed,
          imageUrl,
          createdAt: new Date().toISOString(),
          status: "sent",
        };
        set((s) => ({
          messages: [...s.messages, message],
          conversations: s.conversations
            .map((c) =>
              c.id === conversationId ? { ...c, updatedAt: message.createdAt } : c,
            )
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
        }));
        window.setTimeout(() => {
          set((s) => ({
            messages: s.messages.map((m) =>
              m.id === message.id ? { ...m, status: "delivered" } : m,
            ),
          }));
        }, 400);

        const conv = get().conversations.find((c) => c.id === conversationId);
        const other = conv?.participantIds.find((id) => id !== me);
        const otherProfile = get().profiles.find((p) => p.id === other);
        if (otherProfile?.seed) {
          window.setTimeout(() => {
            const reply: Message = {
              id: crypto.randomUUID(),
              conversationId,
              senderId: otherProfile.id,
              text: "Got it — chatting live on DearMe ✨",
              createdAt: new Date().toISOString(),
              status: "delivered",
            };
            set((s) => ({
              messages: [...s.messages, reply],
              conversations: s.conversations
                .map((c) =>
                  c.id === conversationId ? { ...c, updatedAt: reply.createdAt } : c,
                )
                .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
            }));
          }, 1200);
        }
      },
      markRead: (conversationId) => {
        const me = get().session?.userId;
        if (!me) return;
        set((s) => ({
          messages: s.messages.map((m) =>
            m.conversationId === conversationId && m.senderId !== me
              ? { ...m, status: "read" }
              : m.conversationId === conversationId && m.senderId === me && m.status === "delivered"
                ? { ...m, status: "read" }
                : m,
          ),
        }));
      },
      otherParticipant: (conversation) => {
        const me = get().session?.userId;
        if (!me) return undefined;
        const id = conversation.participantIds.find((p) => p !== me);
        return get().profiles.find((p) => p.id === id);
      },
    }),
    {
      name: "dearme-local",
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
        if (!state) return;
        const existingIds = new Set(state.profiles.map((p) => p.id));
        const missing = seedProfiles.filter((p) => !existingIds.has(p.id));
        if (missing.length) {
          useAppStore.setState({ profiles: [...state.profiles, ...missing] });
        }
      },
      partialize: (s) => ({
        session: s.session,
        profiles: s.profiles,
        likes: s.likes,
        matches: s.matches,
        conversations: s.conversations,
        messages: s.messages,
        blocks: s.blocks,
        reports: s.reports,
      }),
    },
  ),
);

export function useMe() {
  return useAppStore((s) => {
    if (!s.session) return undefined;
    return s.profiles.find((p) => p.id === s.session?.userId);
  });
}
