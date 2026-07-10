# Deployment & Configuration

> **Back to:** [[00-index]]

---

## Overview

Orbit is designed for deployment on **Vercel** (the company behind Next.js), paired with **Supabase** for the PostgreSQL database. The application is a serverless deployment — there is no persistent server process. Each request spins up a function, handles it, and terminates.

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────┐
│                  VERCEL                           │
│                                                   │
│  ┌─────────────┐  ┌──────────────────────────┐  │
│  │  Edge       │  │  Serverless Functions     │  │
│  │  Network    │  │  (Node.js Runtime)        │  │
│  │             │  │                            │  │
│  │  - CDN      │  │  - Server Components      │  │
│  │  - Middleware│  │  - Server Actions         │  │
│  │  - Static   │  │  - API Routes             │  │
│  │    Assets   │  │  - Prisma Queries         │  │
│  └─────────────┘  └──────────────┬───────────┘  │
│                                    │              │
└────────────────────────────────────┼──────────────┘
                                     │ TCP (PostgreSQL)
                                     ▼
┌─────────────────────────────────────────────────┐
│                 SUPABASE                          │
│                                                   │
│  ┌──────────────────┐  ┌─────────────────────┐  │
│  │  PgBouncer       │  │  PostgreSQL         │  │
│  │  (Port 6543)     │  │  (Port 5432)        │  │
│  │  Connection Pool  │  │  Direct Connection  │  │
│  └──────────────────┘  └─────────────────────┘  │
│                                                   │
└─────────────────────────────────────────────────┘
```

---

## Environment Variables

### Required Variables

| Variable | Purpose | Where to Get It |
|----------|---------|-----------------|
| `DATABASE_URL` | Pooled PostgreSQL connection string | Supabase Dashboard → Settings → Database → Connection String (Transaction mode, port 6543) |
| `DIRECT_URL` | Direct PostgreSQL connection string | Supabase Dashboard → Settings → Database → Connection String (Session mode, port 5432) |
| `AUTH_SECRET` | Encrypts session JWTs and cookies | Generate with `openssl rand -base64 32` |
| `AUTH_TRUST_HOST` | Trust the Host header for Auth.js | Always `true` for Vercel |

### `.env.example` Template

```env
# Database (Supabase PostgreSQL connection string)
DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"

# Direct connection (for Prisma migrations - non-pooled)
DIRECT_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres"

# Auth.js
AUTH_SECRET="generate-a-secret-with-openssl-rand-base64-32"
AUTH_TRUST_HOST=true
```

### Variable Anatomy

**`DATABASE_URL` breakdown:**
```
postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true
└────────┘  └──────────────────┘ └────────┘ └──────────────────────────────────────┘└───┘└──────┘└───────────┘
 protocol      username           password         host (pooler)                     port   db    pgbouncer flag
```

- **Port 6543** = Connection pooler (PgBouncer) — use for runtime queries
- **Port 5432** = Direct connection — use for migrations only
- **`?pgbouncer=true`** = Tells Prisma to use compatible transaction handling

---

## Supabase Setup Guide

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click **New Project**
3. Choose a region close to your deployment (e.g., `us-east-1` for Vercel's default)
4. Set a strong database password (you'll need this for connection strings)
5. Wait for provisioning to complete (~2 minutes)

### 2. Get Connection Strings

1. Navigate to **Project Settings → Database → Connection string**
2. Select the **URI** tab

**For `DATABASE_URL` (pooled):**
- Select **Transaction** mode
- Copy the URI
- Ensure port is `6543`
- Append `?pgbouncer=true` if not already present
- Replace `[YOUR-PASSWORD]` with your database password

**For `DIRECT_URL` (direct):**
- Select **Session** mode
- Copy the URI
- Ensure port is `5432`
- Replace `[YOUR-PASSWORD]` with your database password

### 3. Push Database Schema

After configuring your `.env` file:

```bash
npx prisma db push
```

This creates all tables, indexes, and constraints in your Supabase PostgreSQL database based on `prisma/schema.prisma`.

---

## Vercel Deployment Guide

### 1. Connect Repository

1. Go to [vercel.com](https://vercel.com) and import your GitHub repository
2. Vercel auto-detects it as a Next.js project

### 2. Configure Environment Variables

In the Vercel project dashboard → **Settings → Environment Variables**, add:

| Key | Value | Environments |
|-----|-------|--------------|
| `DATABASE_URL` | `postgresql://...6543/postgres?pgbouncer=true` | Production, Preview |
| `DIRECT_URL` | `postgresql://...5432/postgres` | Production, Preview |
| `AUTH_SECRET` | (generated secret) | Production, Preview |
| `AUTH_TRUST_HOST` | `true` | Production, Preview |

### 3. Build Configuration

Vercel uses these defaults (no custom configuration needed):

| Setting | Value |
|---------|-------|
| **Build Command** | `prisma generate && next build` (from package.json) |
| **Output Directory** | `.next` (auto-detected) |
| **Install Command** | `npm install` (triggers `postinstall: prisma generate`) |
| **Node.js Version** | 22.x (recommended) |

### 4. Deploy

Push to `main` branch or merge a PR — Vercel automatically builds and deploys.

---

## Local Development Setup

### Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 22+ | JavaScript runtime |
| npm | 10+ | Package manager |
| PostgreSQL | Any | Database (local or Supabase) |

### Step-by-Step

```bash
# 1. Clone the repository
git clone https://github.com/ronronnniiee/orbit.git
cd orbit

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env

# 4. Edit .env with your database credentials
# (Use Supabase or a local PostgreSQL instance)

# 5. Push schema to database
npx prisma db push

# 6. Start development server
npm run dev

# 7. Open in browser
# http://localhost:3000
```

### Using a Local PostgreSQL Database

If you prefer not to use Supabase for development:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/orbit"
DIRECT_URL="postgresql://postgres:password@localhost:5432/orbit"
AUTH_SECRET="any-random-string-for-dev"
AUTH_TRUST_HOST=true
```

Create the database:
```bash
createdb orbit
npx prisma db push
```

---

## Build Process

```
npm run build
    │
    ├── 1. prisma generate
    │      → Generates Prisma Client (TypeScript types + query engine)
    │      → Output: node_modules/.prisma/client/
    │
    └── 2. next build
           → Compiles TypeScript
           → Bundles client-side JavaScript
           → Pre-renders static pages
           → Optimizes for production
           → Output: .next/
```

### What Happens During Build

| Step | What It Produces |
|------|-----------------|
| `prisma generate` | Type-safe database client based on schema |
| Static page analysis | Determines which pages can be statically generated |
| Server Component compilation | Server-only code (never sent to browser) |
| Client bundle | Optimized JS for interactive components |
| CSS extraction | Tailwind CSS → optimized stylesheet |

---

## Runtime Behavior on Vercel

### Serverless Functions

Each page render and server action executes as a **serverless function**:
- Cold starts are possible (first request after idle period)
- Functions have a max execution time (default: 10s on Hobby, 60s on Pro)
- Each function gets its own Prisma Client instance

### Edge Middleware

The `middleware.ts` runs on Vercel's **Edge Runtime** (globally distributed, ultra-fast):
- Runs before the serverless function
- Cannot use Node.js-specific modules (that's why `auth.config.ts` is separate)
- Handles authentication checks with minimal latency

### Static Assets

| Asset Type | Served From |
|------------|-------------|
| Images, fonts | Vercel Edge CDN |
| JavaScript bundles | Vercel Edge CDN |
| CSS | Vercel Edge CDN |
| Favicon | Vercel Edge CDN |

---

## Database Migrations

### Development (Schema Push)

For rapid iteration without migration history:
```bash
npx prisma db push
```
- Applies schema changes directly
- May reset data if changes are destructive
- No migration files generated

### Production (Migrations — Recommended)

For tracked, reversible changes:
```bash
# Create a migration
npx prisma migrate dev --name add_some_field

# Apply in production
npx prisma migrate deploy
```

### Current State

The project currently uses `prisma db push` (no migration history). For a production system, switching to `prisma migrate` is recommended for:
- Auditable change history
- Safe rollbacks
- Team collaboration on schema changes

---

## Monitoring & Observability

### Currently Implemented

| Aspect | Status |
|--------|--------|
| Error tracking | Not configured |
| Performance monitoring | Vercel Analytics (if enabled) |
| Database monitoring | Supabase Dashboard |
| Logging | Console only (stdout) |
| Uptime monitoring | Not configured |

### Recommended Additions

| Tool | Purpose |
|------|---------|
| Vercel Analytics | Web Vitals, page performance |
| Sentry | Error tracking and alerting |
| Supabase Logs | Database query performance |
| Vercel Logs | Serverless function execution logs |

---

## Security Checklist for Deployment

| Item | Status | Notes |
|------|--------|-------|
| `.env` not committed to git | Yes | Listed in `.gitignore` |
| `AUTH_SECRET` is unique and strong | Required | Must be ≥32 bytes |
| Database password is strong | Required | Set during Supabase project creation |
| HTTPS enforced | Auto | Vercel provides SSL by default |
| Cookie security (HttpOnly, Secure) | Auto | Auth.js handles this |
| No sensitive data in client bundles | Yes | Server Actions keep secrets server-side |

---

## Cost Considerations

### Vercel (Hosting)

| Tier | Cost | Limits |
|------|------|--------|
| Hobby | Free | 100GB bandwidth, personal projects |
| Pro | $20/month | Production use, team features |

### Supabase (Database)

| Tier | Cost | Limits |
|------|------|--------|
| Free | $0 | 500MB storage, 2 projects |
| Pro | $25/month | 8GB storage, daily backups |

**For a student project:** The free tiers of both Vercel and Supabase are sufficient.

---

## Troubleshooting

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| `PrismaClientInitializationError` | Wrong DATABASE_URL | Verify connection string format |
| `ECONNREFUSED` on build | No database access during build | Ensure `DATABASE_URL` is set in Vercel env vars |
| Middleware redirect loop | Middleware matching auth routes | Check matcher pattern excludes `/api/auth` |
| `AUTH_SECRET` error | Missing or invalid secret | Generate with `openssl rand -base64 32` |
| Prisma Client not found | `prisma generate` not run | Run `npm run build` or `npx prisma generate` |

---

*Back to: [[00-index]] — Main documentation index*
