export type Gender = "woman" | "man" | "nonbinary";
export type Goal = "long-term" | "casual" | "friendship" | "figuring-out";
export type AuthMethod = "email" | "phone";
export type MessageStatus = "sent" | "delivered" | "read";

export type Preferences = {
  genders: Gender[];
  ageMin: number;
  ageMax: number;
};

export type Profile = {
  id: string;
  displayName: string;
  email?: string;
  phone?: string;
  passwordHash: string;
  dob: string;
  gender: Gender;
  bio: string;
  city: string;
  interests: string[];
  goal: Goal;
  photos: string[];
  hidden: boolean;
  showOnline: boolean;
  isOnline: boolean;
  lastSeen: string;
  preferences: Preferences;
  seed?: boolean;
};

export type Like = {
  id: string;
  fromId: string;
  toId: string;
  createdAt: string;
};

export type Match = {
  id: string;
  userA: string;
  userB: string;
  createdAt: string;
};

export type Conversation = {
  id: string;
  matchId: string;
  participantIds: [string, string];
  updatedAt: string;
};

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  imageUrl?: string;
  createdAt: string;
  status: MessageStatus;
};

export type Block = {
  id: string;
  blockerId: string;
  blockedId: string;
  createdAt: string;
};

export type Report = {
  id: string;
  reporterId: string;
  reportedId: string;
  reason: string;
  details: string;
  createdAt: string;
};

export type Session = {
  userId: string;
};
