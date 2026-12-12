"use client";

import { create } from "zustand";
import { ageFromDob, isAtLeast18 } from "@/lib/age";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  Block,
  Conversation,
  Gender,
  Goal,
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
  syncFromSupabase: () => Promise<void>;
  signup: (input: SignupInput) => Promise<{ ok: true } | { ok: false; error: string }>;
  login: (input: LoginInput) => Promise<{ ok: true } | { ok: false; error: string }>;
  logout: () => Promise<void>;
  currentUser: () => Profile | undefined;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  addPhoto: (dataUrl: string) => Promise<void>;
  removePhoto: (index: number) => Promise<void>;
  likeProfile: (toId: string) => Promise<{ matched: boolean; conversationId?: string }>;
  discoverProfiles: () => Profile[];
  isBlockedEitherWay: (a: string, b: string) => boolean;
  blockUser: (userId: string) => Promise<void>;
  unblockUser: (userId: string) => Promise<void>;
  reportUser: (userId: string, reason: string, details: string) => Promise<void>;
  conversationWith: (userId: string) => Conversation | undefined;
  sendMessage: (conversationId: string, text: string, imageUrl?: string) => Promise<void>;
  markRead: (conversationId: string) => Promise<void>;
  otherParticipant: (conversation: Conversation) => Profile | undefined;
};

function mapDbProfile(row: Record<string, unknown>): Profile {
  return {
    id: String(row.id),
    displayName: String(row.display_name || "User"),
    dob: String(row.dob || "2000-01-01"),
    gender: (row.gender as Gender) || "woman",
    bio: String(row.bio || ""),
    city: String(row.city || "Anywhere"),
    interests: Array.isArray(row.interests) ? (row.interests as string[]) : [],
    goal: (row.goal as Goal) || "figuring-out",
    photos: Array.isArray(row.photos) ? (row.photos as string[]) : [],
    hidden: Boolean(row.hidden),
    showOnline: row.show_online !== false,
    isOnline: true,
    lastSeen: String(row.last_seen || new Date().toISOString()),
    passwordHash: "",
    preferences: {
      genders: Array.isArray(row.looking_for)
        ? (row.looking_for as Gender[])
        : ["woman", "man", "nonbinary"],
      ageMin: Number(row.age_min || 18),
      ageMax: Number(row.age_max || 45),
    },
  };
}

let realtimeSubscribed = false;

export const useAppStore = create<State>()((set, get) => ({
  hydrated: false,
  session: null,
  profiles: [],
  likes: [],
  matches: [],
  conversations: [],
  messages: [],
  blocks: [],
  reports: [],

  setHydrated: () => {
    set({ hydrated: true });
    void get().syncFromSupabase();
  },

  syncFromSupabase: async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user) {
      set({
        session: null,
        profiles: [],
        likes: [],
        matches: [],
        conversations: [],
        messages: [],
        blocks: [],
      });
      return;
    }

    const [profilesRes, likesRes, matchesRes, convsRes, msgsRes, blocksRes] =
      await Promise.all([
        supabase.from("profiles").select("*"),
        supabase.from("likes").select("*"),
        supabase.from("matches").select("*"),
        supabase.from("conversations").select("*"),
        supabase.from("messages").select("*").order("created_at", { ascending: true }),
        supabase.from("blocks").select("*"),
      ]);

    const profiles = (profilesRes.data || []).map(mapDbProfile);
    const likes: Like[] = (likesRes.data || []).map((l) => ({
      id: l.id,
      fromId: l.from_id,
      toId: l.to_id,
      createdAt: l.created_at,
    }));
    const matches: Match[] = (matchesRes.data || []).map((m) => ({
      id: m.id,
      userA: m.user_a,
      userB: m.user_b,
      createdAt: m.created_at,
    }));
    const matchMap = new Map(matches.map((m) => [m.id, m]));
    const conversations: Conversation[] = (convsRes.data || [])
      .map((c) => {
        const m = matchMap.get(c.match_id);
        if (!m) return null;
        return {
          id: c.id,
          matchId: c.match_id,
          participantIds: [m.userA, m.userB] as [string, string],
          updatedAt: c.updated_at,
        };
      })
      .filter(Boolean) as Conversation[];

    const messages: Message[] = (msgsRes.data || []).map((msg) => ({
      id: msg.id,
      conversationId: msg.conversation_id,
      senderId: msg.sender_id,
      text: msg.body || "",
      imageUrl: msg.image_url || undefined,
      createdAt: msg.created_at,
      status: msg.status || "sent",
    }));

    const blocks: Block[] = (blocksRes.data || []).map((b) => ({
      id: b.id,
      blockerId: b.blocker_id,
      blockedId: b.blocked_id,
      createdAt: b.created_at,
    }));

    set({
      session: { userId: user.id },
      profiles,
      likes,
      matches,
      conversations,
      messages,
      blocks,
    });

    if (!realtimeSubscribed) {
      realtimeSubscribed = true;
      supabase
        .channel("dearme-realtime")
        .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => {
          void get().syncFromSupabase();
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "matches" }, () => {
          void get().syncFromSupabase();
        })
        .subscribe();
    }
  },

  currentUser: () => {
    const { session, profiles } = get();
    if (!session) return undefined;
    return profiles.find((p) => p.id === session.userId);
  },

  signup: async (input) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return { ok: false, error: "Supabase is not configured." };

    if (!input.confirmAdult) {
      return { ok: false, error: "You must confirm you are 18 or older." };
    }
    if (!isAtLeast18(input.dob)) {
      return {
        ok: false,
        error: "DearMe is strictly 18+. Date of birth did not pass verification.",
      };
    }
    if (input.displayName.trim().length < 2) {
      return { ok: false, error: "Please enter your name." };
    }
    if (input.password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }

    const email =
      input.method === "email"
        ? input.email?.trim().toLowerCase()
        : `${input.phone?.replace(/[^0-9]/g, "")}@phone.dearme.app`;

    if (!email) {
      return { ok: false, error: "Email or phone is required." };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password: input.password,
    });

    if (error) return { ok: false, error: error.message };
    if (!data.user) return { ok: false, error: "Signup failed. Please try again." };

    const defaultAvatar = `https://dicebear.com{encodeURIComponent(
      input.displayName.trim(),
    )}&backgroundColor=b6e3f4,c0aede,d1d4f9`;

    const { error: profileError } = await supabase.from("profiles").insert({
      id: data.user.id,
      display_name: input.displayName.trim(),
      dob: input.dob,
      gender: input.gender,
      bio: "",
      city: input.city.trim() || "Anywhere",
      interests: [],
      goal: "figuring-out",
      photos: [defaultAvatar],
      hidden: false,
      show_online: true,
      age_min: 18,
      age_max: 45,
      looking_for: ["woman", "man", "nonbinary"],
    });

    if (profileError) return { ok: false, error: profileError.message };

    await get().syncFromSupabase();
    return { ok: true };
  },

  login: async ({ identifier, password }) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return { ok: false, error: "Supabase is not configured." };

    const clean = identifier.trim().toLowerCase();
    const email = clean.includes("@")
      ? clean
      : `${clean.replace(/[^0-9]/g, "")}@phone.dearme.app`;

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) return { ok: false, error: "Invalid email/phone or password." };

    await get().syncFromSupabase();
    return { ok: true };
  },

  logout: async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    set({ session: null });
  },

  updateProfile: async (patch) => {
    const supabase = getSupabaseBrowserClient();
    const user = get().currentUser();
    if (!supabase || !user) return;

    const dbPatch: Record<string, unknown> = {};
    if (patch.displayName !== undefined) dbPatch.display_name = patch.displayName;
    if (patch.bio !== undefined) dbPatch.bio = patch.bio;
    if (patch.city !== undefined) dbPatch.city = patch.city;
    if (patch.gender !== undefined) dbPatch.gender = patch.gender;
    if (patch.interests !== undefined) dbPatch.interests = patch.interests;
    if (patch.goal !== undefined) dbPatch.goal = patch.goal;
    if (patch.photos !== undefined) dbPatch.photos = patch.photos;
    if (patch.hidden !== undefined) dbPatch.hidden = patch.hidden;
    if (patch.showOnline !== undefined) dbPatch.show_online = patch.showOnline;
    if (patch.preferences !== undefined) {
      dbPatch.age_min = patch.preferences.ageMin;
      dbPatch.age_max = patch.preferences.ageMax;
      dbPatch.looking_for = patch.preferences.genders;
    }

    set((s) => ({profiles: s.profiles.map((p) => (p.id === user.id ? { ...p, ...patch } : p)),
}));
await supabase.from("profiles").update(dbPatch).eq("id", user.id);
await get().syncFromSupabase();
},
addPhoto: async (dataUrl) => {
const user = get().currentUser();
if (!user || user.photos.length >= 6) return;
await get().updateProfile({ photos: [...user.photos, dataUrl] });
},
removePhoto: async (index) => {
const user = get().currentUser();
if (!user || user.photos.length <= 1) return;
await get().updateProfile({ photos: user.photos.filter((_, i) => i !== index) });
},
likeProfile: async (toId) => {
const supabase = getSupabaseBrowserClient();
const me = get().currentUser();
if (!supabase || !me) return { matched: false };
await supabase
.from("likes")
.upsert({ from_id: me.id, to_id: toId }, { onConflict: "from_id,to_id" });
const { data: reverseLike } = await supabase
.from("likes")
.select("*")
.eq("from_id", toId)
.eq("to_id", me.id)
.maybeSingle();
if (reverseLike) {
const [userA, userB] = [me.id, toId].sort();
let { data: match } = await supabase
.from("matches")
.select("*")
.eq("user_a", userA)
.eq("user_b", userB)
.maybeSingle();
if (!match) {
const res = await supabase
.from("matches")
.insert({ user_a: userA, user_b: userB })
.select("*")
.single();
match = res.data;
}
if (match) {
let { data: conv } = await supabase
.from("conversations")
.select("*")
.eq("match_id", match.id)
.maybeSingle();
if (!conv) {
const res = await supabase
.from("conversations")
.insert({ match_id: match.id })
.select("*")
.single();
conv = res.data;
}
await get().syncFromSupabase();
return { matched: true, conversationId: conv?.id };
}
}
await get().syncFromSupabase();
return { matched: false };
},
discoverProfiles: () => {
const { profiles, likes, session } = get();
const me = get().currentUser();
if (!session || !me) return [];
const likedIds = new Set(likes.filter((l) => l.fromId === me.id).map((l) => l.toId));
return profiles.filter((p) => {
if (p.id === me.id || p.hidden) return false;
if (likedIds.has(p.id)) return false;
if (get().isBlockedEitherWay(me.id, p.id)) return false;
const age = ageFromDob(p.dob);
if (age < me.preferences.ageMin || age > me.preferences.ageMax) return false;
if (!me.preferences.genders.includes(p.gender)) return false;
return true;
});
},
isBlockedEitherWay: (a, b) => {
return get().blocks.some(
(bl) =>
(bl.blockerId === a && bl.blockedId === b) ||
(bl.blockerId === b && bl.blockedId === a),
);
},
blockUser: async (userId) => {
const supabase = getSupabaseBrowserClient();
const me = get().currentUser();
if (!supabase || !me) return;
await supabase.from("blocks").insert({ blocker_id: me.id, blocked_id: userId });
await get().syncFromSupabase();
},
unblockUser: async (userId) => {
const supabase = getSupabaseBrowserClient();
const me = get().currentUser();
if (!supabase || !me) return;
await supabase.from("blocks").delete().eq("blocker_id", me.id).eq("blocked_id", userId);
await get().syncFromSupabase();
},
reportUser: async (userId, reason, details) => {
const supabase = getSupabaseBrowserClient();
const me = get().currentUser();
if (!supabase || !me) return;
await supabase.from("reports").insert({
reporter_id: me.id,
reported_id: userId,
reason,
details,
});
},
conversationWith: (userId) => {
const me = get().currentUser();
if (!me) return undefined;
return get().conversations.find(
(c) => c.participantIds.includes(me.id) && c.participantIds.includes(userId),
);
},
sendMessage: async (conversationId, text, imageUrl) => {
const supabase = getSupabaseBrowserClient();
const me = get().currentUser();
if (!supabase || !me) return;
if (!text.trim() && !imageUrl) return;
await supabase.from("messages").insert({
conversation_id: conversationId,
sender_id: me.id,
body: text.trim(),
image_url: imageUrl || null,
status: "sent",
});
await get().syncFromSupabase();
},
markRead: async (conversationId) => {
const supabase = getSupabaseBrowserClient();
const me = get().currentUser();
if (!supabase || !me) return;
await supabase
.from("messages")
.update({ status: "read" })
.eq("conversation_id", conversationId)
.neq("sender_id", me.id)
.neq("status", "read");
},
otherParticipant: (conversation) => {
const me = get().currentUser();
if (!me) return undefined;
const otherId = conversation.participantIds.find((id) => id !== me.id);
return get().profiles.find((p) => p.id === otherId);
},
}));

export function useMe() {
  return useAppStore((s) => {
    if (!s.session) return undefined;
    return s.profiles.find((p) => p.id === s.session?.userId);
  });
}