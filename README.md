# DearMe

Free dating and real-time messaging for singles 18+. Telegram-inspired UI, no subscriptions.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up with email or phone, a date of birth that is 18+, and the adult confirmation checkbox. Demo profiles live in the browser (localStorage) so Discover, Connect, and chat work without a backend.

## Optional: Supabase

1. Create a project and run `supabase/schema.sql`.
2. Enable Realtime on the `messages` table.
3. Create a Storage bucket named `avatars`.
4. Copy `.env.example` to `.env.local` and add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

The UI listens for `postgres_changes` on `messages` when those keys are present.

## Stack

Next.js App Router, Tailwind CSS, Lucide, Zustand, Supabase client libraries.
