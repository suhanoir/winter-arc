# ⚔️ WINTER ARC — 120-Day Transformation Protocol

A complete, polished 120-day personal transformation and discipline tracker built with Next.js 15, TypeScript, Tailwind CSS, Prisma ORM, and a minimal cyberpunk aesthetic.

---

## 🚀 Features

- **120-Day Dynamic Engine**: Calculates current day (`Day X / 120`) from start date and archives every single day.
- **No Zero Days Philosophy**: Tasks support both a full target and a minimum target to protect momentum and consistency.
- **Dashboard Command Center**: Real-time streak tracking, interactive task checklist, daily check-in widget, and active goals.
- **Transformation Tracking**: Before &rarr; Now metric progression (pushups, coding hours, screen time, body weight).
- **120-Day Interactive Timeline Matrix**: Visual calendar grid with status indicators for all 120 days.
- **7-Day Weekly Reviews**: Structured reflection prompts for each week of the journey.
- **Theme Engine**: Persistent Cyberpunk Dark mode and Clean Light mode.
- **Session Auth**: Secure bcrypt password hashing, encrypted JWT session cookies, and route protection middleware.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide React, Framer Motion
- **Backend**: Next.js Server Actions & API Routes
- **Database**: PostgreSQL / SQLite with Prisma ORM
- **Authentication**: BcryptJS + Jose JWT in HTTP-Only Cookies

---

## 💻 Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Setup environment variables**:
   Create a `.env` file with:
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="winter_arc_cyber_secret_key_2026_super_secure_auth_token_9999"
   NODE_ENV="development"
   ```

3. **Initialize Database & Seed Data**:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

   **Demo Login**:
   - Email: `demo@winterarc.com`
   - Password: `password123`
   - Or click **"QUICK DEMO ACCOUNT (DAY 37)"** on the login page.

---

## 🌐 Deploying to Vercel (Step-by-Step)

### Step 1: Push Code to GitHub
1. In the project folder, initialize git and commit:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Winter Arc full-stack application"
   ```
2. Create a new repository on [GitHub](https://github.com/new) named `winter-arc`.
3. Link and push your code:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/winter-arc.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Get a Free Cloud PostgreSQL Database
Choose one of the following free cloud databases:
- **Option A (Recommended)**: [Neon.tech](https://neon.tech) (Free serverless PostgreSQL, takes 30 seconds).
- **Option B**: [Supabase](https://supabase.com) (Create a new project &rarr; copy Database Connection String URI).
- **Option C**: [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres) (Add Storage directly in your Vercel project).

Copy your PostgreSQL connection string:
```
postgresql://[user]:[password]@[host]/[database]?sslmode=require
```

### Step 3: Switch Prisma Datasource to PostgreSQL
In `prisma/schema.prisma`, update the datasource:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Push the schema to your cloud database from your computer:
```bash
# In your local .env, set DATABASE_URL to your cloud postgres URL, then run:
npx prisma db push
npx tsx prisma/seed.ts
```

Commit the schema change:
```bash
git add prisma/schema.prisma
git commit -m "Set Prisma provider to PostgreSQL for production deployment"
git push origin main
```

### Step 4: Import into Vercel
1. Go to [Vercel Dashboard](https://vercel.com/dashboard) and click **"Add New..."** &rarr; **"Project"**.
2. Select your `winter-arc` GitHub repository and click **"Import"**.
3. Under **Environment Variables**, add:
   - `DATABASE_URL`: *(Your cloud PostgreSQL connection string)*
   - `JWT_SECRET`: *(A random secure 32+ character string)*
   - `NODE_ENV`: `production`
4. Click **"Deploy"**.

Your application will be live on `https://your-winter-arc.vercel.app`! 🎉

