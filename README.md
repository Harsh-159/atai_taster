# AI Club Competitions 🤖

A modern, fast, Kaggle-style mini competition platform built with Next.js 14, Supabase (Auth, Database, Realtime subscriptions), and shadcn/ui.

## Live Leaderboard
Features a real-time updating leaderboard that automatically ranks students based on their average score across all three datasets (Titanic, Mushroom, Heart Disease).

## Stack
- Next.js 14 (App Router)
- React 18
- Tailwind CSS & shadcn/ui
- Supabase SSR for Authentication
- Supabase Postgres & Realtime
- papaparse for client-side CSV processing

## Setup & Deployment Instructions

### 1. Supabase Project Setup
1. Create a new project on [Supabase.com](https://supabase.com/).
2. Navigate to the SQL Editor and paste the contents of `supabase/migrations/001_init.sql` to initialize your schemas and RLS policies.
3. Open Supabase Storage and create a public bucket named `datasets`.
4. Upload your `titanic_train.csv`, `titanic_test.csv`, `mushroom_train.csv`, `mushroom_test.csv`, `heart_train.csv`, and `heart_test.csv` files to the root of the `datasets` bucket.

### 2. Answer Key Formatting
The server verifies predictions completely server-side. You must format your label sequences as a dictionary matching ID to Label:
For example:
- Titanic: `{"892":0, "893":1, ...}`
- Mushroom: `{"1":0, "2":1, ...}`
- Heart Disease: `{"1":1, "2":0, ...}`

### 3. Local Environment setup
Copy the example environment file:
```bash
cp .env.local.example .env.local
```
Fill in the Supabase keys from your project settings, and paste the minified JSON arrays generated in Step 2 into their corresponding variables `*_ANSWERS`.

### 4. Running locally
Install dependencies:
```bash
npm install
```
Start the development server:
```bash
npm run dev
```
Visit http://localhost:3000 to see the application!

### 5. Deployment (Vercel)
1. Push your repository to GitHub.
2. Sign into [Vercel](https://vercel.com/) and click "Add New Project".
3. Add the environment variables from your `.env.local` to Vercel's Environment Variables pane.
4. Click Deploy. 
