-- DearMe schema for Supabase (Auth + Postgres + Realtime + Storage)
-- Run in the SQL editor after creating a project. Enable Realtime on `messages`.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  dob date not null,
  gender text not null check (gender in ('woman', 'man', 'nonbinary')),
  bio text default '',
  city text default '',
  interests text[] default '{}',
  goal text default 'figuring-out',
  photos text[] default '{}',
  hidden boolean default false,
  show_online boolean default true,
  last_seen timestamptz default now(),
  age_min int default 18,
  age_max int default 45,
  looking_for text[] default array['woman','man','nonbinary'],
  created_at timestamptz default now(),
  constraint adult_only check (dob <= (current_date - interval '18 years'))
);

create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  unique (from_id, to_id)
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references public.profiles(id) on delete cascade,
  user_b uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  unique (user_a, user_b)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  updated_at timestamptz default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text default '',
  image_url text,
  created_at timestamptz default now(),
  status text default 'sent' check (status in ('sent', 'delivered', 'read'))
);

create table if not exists public.blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  unique (blocker_id, blocked_id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  details text default '',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.likes enable row level security;
alter table public.matches enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;

create policy "read visible profiles" on public.profiles
  for select using (
    auth.uid() is not null and (hidden = false or id = auth.uid())
  );

create policy "update own profile" on public.profiles
  for update using (id = auth.uid());

create policy "insert own profile" on public.profiles
  for insert with check (id = auth.uid());

create policy "likes read" on public.likes
  for select using (from_id = auth.uid() or to_id = auth.uid());

create policy "likes write" on public.likes
  for insert with check (from_id = auth.uid());

create policy "matches read" on public.matches
  for select using (user_a = auth.uid() or user_b = auth.uid());

create policy "messages in my conversations" on public.messages
  for select using (
    exists (
      select 1 from public.conversations c
      join public.matches m on m.id = c.match_id
      where c.id = messages.conversation_id
        and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

create policy "send messages" on public.messages
  for insert with check (sender_id = auth.uid());

create policy "blocks own" on public.blocks
  for all using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

create policy "reports insert" on public.reports
  for insert with check (reporter_id = auth.uid());

-- Storage: create a public bucket named `avatars` in the dashboard.
-- Realtime: Database → Replication → enable `messages`.
