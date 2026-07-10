# Orbit - System Architecture Documentation

> **Last Updated:** July 2026  
> **Version:** 0.1.0  
> **Repository:** [github.com/ronronnniiee/orbit](https://github.com/ronronnniiee/orbit)

---

## What is Orbit?

Orbit is an **adaptive workspace platform designed for students**. It combines notes, tasks, and calendar views into a single unified application. Users can create personal, group, or organization workspaces to collaborate with peers, manage assignments, and keep track of deadlines.

### Core Features

| Feature | Description |
|---------|-------------|
| **Workspaces** | Create personal, group, or organization workspaces with role-based membership (Admin, Officer, Member) |
| **Rich Text Documents** | Full-featured document editor powered by Tiptap with task lists, code blocks, and formatting |
| **Task Management** | Kanban board and list views with priority levels, due dates, and assignee support |
| **Calendar View** | Monthly calendar with day-task panels showing scheduled deadlines |
| **Dashboard** | Aggregated overview of recent documents and upcoming tasks across all workspaces |

---

## Architecture at a Glance

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                          │
│  React 19 + Next.js 16 App Router (Server & Client Components)  │
│  Tailwind CSS 4 + shadcn/ui + Radix UI                          │
└──────────────────────────┬──────────────────────────────────────┘
                           │ Server Actions (RPC-style)
                           │ No REST API / No GraphQL
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                     SERVER (Next.js Runtime)                      │
│  Auth.js v5 (JWT Sessions) + Middleware Route Protection         │
│  Server Actions (lib/actions/*) — Business Logic Layer           │
│  Prisma ORM Client                                               │
└──────────────────────────┬──────────────────────────────────────┘
                           │ Prisma Client (TCP)
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATABASE (PostgreSQL)                          │
│  Hosted on Supabase (Connection Pooling via PgBouncer)           │
│  5 Models: User, Workspace, WorkspaceMember, Document, Task      │
└─────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack Summary

| Layer | Technology | Version |
|-------|-----------|---------|
| **Framework** | Next.js (App Router) | 16.2.4 |
| **UI Library** | React | 19.2.4 |
| **Language** | TypeScript | 5.x |
| **Styling** | Tailwind CSS | 4.x |
| **Component Library** | shadcn/ui + Radix UI | Latest |
| **Database** | PostgreSQL (Supabase) | — |
| **ORM** | Prisma | 6.19.3 |
| **Authentication** | Auth.js (NextAuth v5) | 5.0.0-beta.31 |
| **Rich Text Editor** | Tiptap | 3.27.3 |
| **Icons** | Lucide React | 1.24.0 |
| **Date Utilities** | date-fns | 4.4.0 |
| **Deployment** | Vercel (recommended) | — |

---

## Documentation Index

This documentation is organized into focused modules. Each file covers a specific concern:

| File | Topic |
|------|-------|
| [[01-frontend-architecture]] | Frontend architecture, component patterns, rendering strategy |
| [[02-backend-and-data-flow]] | Backend architecture, Server Actions, data flow patterns |
| [[03-database-schema]] | Database schema, models, relationships, and Prisma setup |
| [[04-authentication-and-security]] | Auth.js setup, JWT sessions, middleware, route protection |
| [[05-project-structure]] | File/folder conventions, naming patterns, code organization |
| [[06-deployment-and-configuration]] | Environment variables, Vercel deployment, Supabase setup |

---

## Key Architectural Decisions

### 1. No REST API — Server Actions Only
Orbit does **not** expose traditional REST or GraphQL endpoints. All data mutations and queries from the client go through **Next.js Server Actions** (`"use server"` functions). This eliminates the need for API route files, reduces boilerplate, and keeps the codebase tightly integrated.

### 2. Full-Stack Monolith
The frontend and backend live in a single Next.js application. There is no separate backend service. The Prisma ORM connects directly to the PostgreSQL database from the server-side runtime.

### 3. Server Components by Default
Pages use React Server Components for data fetching (zero client-side JavaScript for data loading). Interactive UI (forms, drag-and-drop, editors) is isolated in `"use client"` components.

### 4. JWT-Based Sessions (No Database Sessions)
Auth.js is configured with `strategy: "jwt"`. Sessions are stored as encrypted tokens in HTTP-only cookies — there is no `Session` table in the database. This keeps the auth layer stateless and fast.

### 5. Workspace-Scoped Access Control
All data access is scoped to workspaces. Every server action verifies workspace membership before performing operations. This is the primary authorization boundary.

---

## Who Is This Documentation For?

- **New developers** joining the project who need to understand the full system
- **Independent contributors** evaluating the codebase for contribution
- **Students/learners** studying modern full-stack Next.js architecture patterns

---

*Navigate to the individual documentation files linked above for deep dives into each layer.*
