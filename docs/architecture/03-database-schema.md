# Database & Data Layer

> **Back to:** [[00-index]]

---

## Overview

Orbit uses **PostgreSQL** as its database, hosted on **Supabase** (a managed Postgres platform with built-in connection pooling). The application communicates with the database through **Prisma ORM** (v6.19.3), which provides type-safe database access, schema management, and migrations.

---

## Database Hosting (Supabase)

| Aspect | Details |
|--------|---------|
| **Provider** | Supabase (PostgreSQL) |
| **Connection Pooling** | PgBouncer (via Supabase's pooler on port 6543) |
| **Direct Connection** | Port 5432 (used for Prisma migrations only) |
| **Free Tier** | Available — suitable for development |

### Why Two Connection URLs?

```env
# Pooled connection (for application queries at runtime)
DATABASE_URL="postgresql://...@pooler.supabase.com:6543/postgres?pgbouncer=true"

# Direct connection (for schema migrations)
DIRECT_URL="postgresql://...@pooler.supabase.com:5432/postgres"
```

- **`DATABASE_URL`** — Uses PgBouncer connection pooling. Efficient for serverless environments (Vercel) where many short-lived connections are opened. Appends `?pgbouncer=true` to signal Prisma to use compatible query patterns.
- **`DIRECT_URL`** — Bypasses the pooler. Required for DDL operations (`prisma db push`, `prisma migrate`) that need persistent connections.

---

## Prisma Setup

### Client Singleton

```tsx
// lib/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

**Why?** In development, Next.js hot-reloads modules frequently. Without the singleton pattern, each reload creates a new `PrismaClient` instance, eventually exhausting the database connection pool. Storing the client on `globalThis` ensures only one instance exists.

### Prisma Configuration

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

### Build Integration

The `package.json` build script generates the Prisma Client before building:
```json
"build": "prisma generate && next build",
"postinstall": "prisma generate"
```

---

## Entity-Relationship Diagram

```
┌─────────────────┐
│      User       │
├─────────────────┤
│ id (PK, cuid)   │
│ email (unique)   │
│ name?            │
│ password (hash)  │
│ createdAt        │
└────────┬────────┘
         │
         │ 1:N (created)        1:N (membership)
         ▼                      ▼
┌─────────────────┐    ┌───────────────────┐
│    Workspace    │◀───│  WorkspaceMember   │
├─────────────────┤    ├───────────────────┤
│ id (PK, cuid)   │    │ id (PK, cuid)     │
│ name             │    │ workspaceId (FK)  │
│ type             │    │ userId (FK)       │
│ createdAt        │    │ role              │
│ createdById (FK) │    │ @@unique(ws+user) │
└────────┬────────┘    └───────────────────┘
         │
         │ 1:N                    1:N
         ▼                        ▼
┌─────────────────┐    ┌─────────────────┐
│    Document     │    │      Task       │
├─────────────────┤    ├─────────────────┤
│ id (PK, cuid)   │    │ id (PK, cuid)   │
│ workspaceId (FK)│    │ workspaceId (FK)│
│ title            │    │ title            │
│ content? (JSON)  │    │ description?     │
│ createdById (FK) │    │ status           │
│ updatedAt        │    │ priority         │
│ createdAt        │    │ dueDate?         │
└─────────────────┘    │ assigneeId? (FK) │
                       │ createdById (FK) │
                       │ createdAt        │
                       └─────────────────┘
```

---

## Model Definitions

### User

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | String | PK, cuid() | Unique identifier |
| `email` | String | Unique | User's email (login credential) |
| `name` | String? | Optional | Display name |
| `password` | String | Required | bcrypt-hashed password |
| `createdAt` | DateTime | Default: now() | Account creation timestamp |

**Relations:**
- Has many `WorkspaceMember` (workspaces they belong to)
- Has many `Workspace` (workspaces they created)
- Has many `Document` (documents they created)
- Has many `Task` as creator
- Has many `Task` as assignee

---

### Workspace

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | String | PK, cuid() | Unique identifier |
| `name` | String | Required | Workspace display name |
| `type` | String | Required | One of: `PERSONAL`, `GROUP`, `ORGANIZATION` |
| `createdAt` | DateTime | Default: now() | Creation timestamp |
| `createdById` | String | FK → User.id | Who created this workspace |

**Relations:**
- Belongs to `User` (creator)
- Has many `WorkspaceMember`
- Has many `Document`
- Has many `Task`

**Workspace Types:**
| Type | Intended Use |
|------|-------------|
| `PERSONAL` | Individual workspace for one user |
| `GROUP` | Small team/study group collaboration |
| `ORGANIZATION` | Larger teams, clubs, or class-wide spaces |

---

### WorkspaceMember

The join table that establishes the many-to-many relationship between Users and Workspaces, with an additional `role` field.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | String | PK, cuid() | Unique identifier |
| `workspaceId` | String | FK → Workspace.id | Which workspace |
| `userId` | String | FK → User.id | Which user |
| `role` | String | Required | One of: `ADMIN`, `OFFICER`, `MEMBER` |

**Unique Constraint:** `@@unique([workspaceId, userId])` — A user can only be a member of a workspace once.

**Cascade Deletes:** If a Workspace or User is deleted, their membership records are automatically removed.

**Roles:**
| Role | Intended Permissions |
|------|---------------------|
| `ADMIN` | Full control (auto-assigned to workspace creator) |
| `OFFICER` | Elevated permissions (management) |
| `MEMBER` | Standard access (view and edit content) |

> **Note:** Role-based permission enforcement is not yet implemented in the server actions. Currently, any workspace member can perform any operation. The roles exist in the schema for future use.

---

### Document

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | String | PK, cuid() | Unique identifier |
| `workspaceId` | String | FK → Workspace.id | Parent workspace |
| `title` | String | Required | Document title |
| `content` | String? | Optional | Tiptap JSON stored as text |
| `createdById` | String | FK → User.id | Document creator |
| `updatedAt` | DateTime | @updatedAt | Auto-updated on modification |
| `createdAt` | DateTime | Default: now() | Creation timestamp |

**Content Storage:** Document content is stored as a **JSON string** (serialized Tiptap editor state). It's not stored as a native JSON column — it uses a regular `String` type for maximum compatibility.

**Cascade Delete:** If the parent workspace is deleted, all its documents are removed.

---

### Task

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | String | PK, cuid() | Unique identifier |
| `workspaceId` | String | FK → Workspace.id | Parent workspace |
| `title` | String | Required | Task title |
| `description` | String? | Optional | Task details |
| `status` | String | Default: `TODO` | One of: `TODO`, `IN_PROGRESS`, `DONE` |
| `priority` | String | Default: `MEDIUM` | One of: `LOW`, `MEDIUM`, `HIGH` |
| `dueDate` | DateTime? | Optional | Task deadline |
| `assigneeId` | String? | FK → User.id, Optional | Assigned user |
| `createdById` | String | FK → User.id | Task creator |
| `createdAt` | DateTime | Default: now() | Creation timestamp |

**Status Values (Kanban Columns):**
| Status | Display Label | Kanban Color |
|--------|---------------|-------------|
| `TODO` | To Do | Blue |
| `IN_PROGRESS` | In Progress | Amber |
| `DONE` | Done | Green |

**Priority Values:**
| Priority | Display | Badge Variant |
|----------|---------|--------------|
| `LOW` | low | secondary (gray) |
| `MEDIUM` | medium | default |
| `HIGH` | high | destructive (red) |

---

## ID Generation

All models use **CUID** (Collision-resistant Unique Identifier) for primary keys:
```prisma
id String @id @default(cuid())
```

CUIDs are:
- URL-safe (no special characters)
- Sortable by creation time (rough ordering)
- Collision-resistant without coordination
- Shorter than UUIDs

Example: `clx5g7k8s0001p8mv1234abcd`

---

## Query Patterns

### Workspace-Scoped Queries

All data fetching is scoped to workspaces the user belongs to:

```tsx
// Get all workspace IDs the user is a member of
const memberships = await prisma.workspaceMember.findMany({
  where: { userId: session.user.id },
  select: { workspaceId: true },
});
const workspaceIds = memberships.map(m => m.workspaceId);

// Query across multiple workspaces
const tasks = await prisma.task.findMany({
  where: { workspaceId: { in: workspaceIds } },
});
```

### Compound Unique Lookup

Workspace membership checks use the compound unique constraint:
```tsx
const membership = await prisma.workspaceMember.findUnique({
  where: {
    workspaceId_userId: { workspaceId, userId },
  },
});
```

### Relation Includes

Prisma's `include` is used to fetch related data in a single query:
```tsx
const tasks = await prisma.task.findMany({
  where: { workspaceId },
  include: {
    assignee: { select: { id: true, name: true, email: true } },
    createdBy: { select: { id: true, name: true, email: true } },
  },
});
```

### Aggregation Counts

The `_count` feature provides efficient counting without loading full records:
```tsx
const workspace = await prisma.workspace.findUnique({
  where: { id: workspaceId },
  include: {
    _count: { select: { members: true, documents: true, tasks: true } },
  },
});
// workspace._count.members → number
```

---

## Schema Management Commands

| Command | Purpose |
|---------|---------|
| `npx prisma db push` | Push schema changes to database (development) |
| `npx prisma migrate dev` | Create and apply a migration (recommended for production) |
| `npx prisma generate` | Regenerate the Prisma Client (types) |
| `npx prisma studio` | Open visual database browser |

---

*Next: [[04-authentication-and-security]] — How users are authenticated and routes protected*
