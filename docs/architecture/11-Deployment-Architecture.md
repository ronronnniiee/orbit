# Deployment Architecture

## Overview

Orbit is deployed on **Vercel** as a serverless application connected to a **Supabase PostgreSQL** database.

```
                    Internet
                       |
                       v
            ┌──────────────────┐
            │  Vercel CDN Edge │  (global, 30+ regions)
            │                  │
            │  Static Assets   │  ← JS, CSS, images (cached globally)
            │  Edge Middleware  │  ← JWT auth check (runs at edge)
            └────────┬─────────┘
                     |
                     v
            ┌──────────────────┐
            │ Vercel Serverless │  (regional, auto-scaling)
            │                   │
            │ Server Components │  ← Page rendering
            │ Server Actions    │  ← Data mutations
            │ API Routes        │  ← Auth.js callbacks
            └────────┬──────────┘
                     |
                     v
            ┌──────────────────┐
            │ Supabase          │
            │                   │
            │ PgBouncer (:6543) │  ← Connection pooler
            │       |           │
            │ PostgreSQL (:5432)│  ← Actual database
            └───────────────────┘
```

## How Vercel Serverless Works

### Function Lifecycle

```
Request arrives
       |
       v
Cold start? ──Yes──> Boot function (load dependencies, create Prisma client)
       |                      |
       No                     v
       |              Function warm (reuse existing instance)
       v                      |
Execute handler <─────────────┘
       |
       v
Return response
       |
       v
Function stays warm for ~5-15 minutes
       |
       v
No new requests? → Function shuts down (freed from memory)
```

### Key Characteristics

| Aspect | Behavior |
|---|---|
| Scaling | Auto-scales to concurrent requests (0 to thousands) |
| Cold starts | ~200-500ms for a Next.js function |
| Memory | 1024MB default per function |
| Timeout | 10s (Hobby), 60s (Pro) |
| Regions | Deployed closest to your database |
| Cost | Pay per invocation (generous free tier) |

### How This Affects Orbit

- **Each page render** is a separate function invocation
- **Each server action** is a separate function invocation
- **No shared state** between invocations (use database for state)
- **Prisma singleton** ensures one client per function instance (not per request)

## Connection Pooling Deep Dive

### The Problem

```
Without pooling:

Function 1 ──> opens connection ──> PostgreSQL (max: 100 connections)
Function 2 ──> opens connection ──> PostgreSQL
Function 3 ──> opens connection ──> PostgreSQL
...
Function 101 ──> FAILS (too many connections!)
```

Serverless functions are ephemeral. Under load, hundreds of functions may try to connect simultaneously, each creating its own connection. PostgreSQL has a hard connection limit (typically 100 for Supabase free tier).

### The Solution: PgBouncer

```
With pooling (PgBouncer):

Function 1 ─┐
Function 2 ──┼──> PgBouncer ──> PostgreSQL (only 10-20 actual connections)
Function 3 ─┘    (port 6543)     (port 5432)
...
Function 200 ─┘

PgBouncer multiplexes hundreds of client connections
into a small pool of actual PostgreSQL connections.
```

### Configuration in Orbit

```
# .env

# Application uses pooled connection (through PgBouncer)
DATABASE_URL="postgresql://user:pass@db.project.supabase.co:6543/postgres?pgbouncer=true"

# Prisma Migrate uses direct connection (needs transaction support)
DIRECT_URL="postgresql://user:pass@db.project.supabase.co:5432/postgres"
```

In `schema.prisma`:
```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

**Why two URLs?**
- `DATABASE_URL` (port 6543): Goes through PgBouncer. Used at runtime. Supports many concurrent connections.
- `DIRECT_URL` (port 5432): Bypasses PgBouncer. Used only for migrations (which need full transaction support that PgBouncer in transaction mode does not provide).

## Environment Variables

### Required for Deployment

| Variable | Example | Purpose |
|---|---|---|
| `DATABASE_URL` | `postgresql://...@...supabase.co:6543/postgres?pgbouncer=true` | Runtime database connection |
| `DIRECT_URL` | `postgresql://...@...supabase.co:5432/postgres` | Migration database connection |
| `AUTH_SECRET` | `openssl rand -base64 32` | Encrypts JWT cookies |
| `AUTH_TRUST_HOST` | `true` | Trust Vercel host header |

### How to Set on Vercel

```bash
# Via Vercel CLI
vercel env add DATABASE_URL
vercel env add DIRECT_URL
vercel env add AUTH_SECRET
vercel env add AUTH_TRUST_HOST
```

Or via Vercel Dashboard: Project Settings > Environment Variables

## Build Process on Vercel

```
git push to main
       |
       v
Vercel detects push, starts build
       |
       v
npm install (installs dependencies)
       |
       v
postinstall: prisma generate (generates Prisma Client)
       |
       v
next build (compiles app, static analysis, generates serverless functions)
       |
       v
Deploy to CDN + serverless infrastructure
       |
       v
Live at your-project.vercel.app
```

## Prisma in Serverless (Singleton Pattern)

```typescript
// lib/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

**Why this pattern?**

- **In development:** Hot-reload creates new modules on every save. Without the global, each reload would create a new PrismaClient (and a new connection pool). The global ensures we reuse the same client.
- **In production:** Each serverless function instance gets ONE PrismaClient. The singleton ensures multiple imports within the same function share one client.

---

Back to [[00-Index]]
