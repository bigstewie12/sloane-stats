# Sloane Stats — Setup Guide

## 1. Install Node.js

Download and install Node.js from https://nodejs.org (LTS version recommended).

## 2. Install dependencies

```bash
cd sloane-stats
npm install
```

## 3. Create a Supabase project

1. Go to https://supabase.com and create a free account
2. Create a new project (name it "sloane-stats" or similar)
3. Wait for it to provision (~2 minutes)
4. Go to **Settings → API** and copy:
   - **Project URL** (looks like `https://xxxx.supabase.co`)
   - **anon public key** (starts with `eyJ...`)

## 4. Configure environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and paste your Supabase URL and key.

## 5. Set up the database

In your Supabase dashboard, go to **SQL Editor** and run each migration file
in order (copy & paste the contents):

1. `supabase/migrations/001_create_diaper_logs.sql`
2. `supabase/migrations/002_create_feeding_logs.sql`
3. `supabase/migrations/003_create_tummy_time_logs.sql`
4. `supabase/migrations/004_rls_policies.sql`

## 6. Invite family members

In Supabase dashboard → **Authentication → Users → Invite user**  
Enter each family member's email. They'll receive a magic link to sign in.

## 7. Run the app locally

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## 8. Deploy to Vercel (free)

1. Push this folder to a GitHub repo
2. Go to https://vercel.com, click "New Project", import your repo
3. Add environment variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Click Deploy — done! 🎉

Your app will be live at `https://sloane-stats.vercel.app` (or similar).

---

## Importing your existing data

1. Go to `/import` in the app
2. Download the CSV template for diapers or feedings
3. Fill it in with your handwritten records
4. Upload and map the columns
5. Click Import

**Tip:** For `logged_at`, use the format `2025-03-01 08:30:00`  
**Valid diaper types:** `pee`, `poop`, `both`  
**Valid feeding types:** `breast`, `bottle`  
**Valid milk types:** `breast_milk`, `formula`
