# Orbit Architecture Documentation

> A comprehensive reference for developers working on or integrating with the Orbit platform.

## Navigation

This documentation is split into focused files for easy Obsidian navigation:

| File | Description |
|---|---|
| [[01-Project-Overview]] | What Orbit is, target users, current version |
| [[02-Tech-Stack]] | Complete technology breakdown with versions |
| [[03-Architecture-Pattern]] | Server Actions, data flow, no REST API |
| [[04-Project-Structure]] | Directory tree, App Router, route groups |
| [[05-Database-Schema]] | All models, relationships, constraints |
| [[06-Authentication-Flow]] | Signup to session, split auth config pattern |
| [[07-Server-Actions]] | All actions, access control, verifyWorkspaceAccess |
| [[08-Component-Architecture]] | Server vs client components, shadcn/ui |
| [[09-Key-Technical-Decisions]] | Why each technology was chosen |
| [[10-Security-Model]] | Route protection, access control, CSRF |
| [[11-Deployment-Architecture]] | Vercel serverless, Supabase pooling |
| [[12-Development-Workflow]] | Local setup, scripts, adding features |
| [[13-Roadmap]] | Current limitations and future plans |

## Quick Facts

- **Framework:** Next.js 16.2.4 (App Router)
- **Language:** TypeScript
- **Database:** PostgreSQL (Supabase) via Prisma 6.19.3
- **Auth:** Auth.js v5 (JWT sessions)
- **API Pattern:** No REST API -- uses Server Actions
- **Deployment:** Vercel (serverless)
- **Current Version:** v0.1 (MVP)


---

# Project Overview

## What is Orbit?

**Orbit** is a student workspace platform -- think of it as "Notion for students" -- designed to help individuals, study groups, and student organizations manage their academic and collaborative work in one unified space.

## What Problem It Solves

Students juggle multiple tools for notes, tasks, calendars, and group projects. Orbit consolidates these into a single workspace that adapts its features based on context:

- **Personal Workspaces** -- Individual note-taking, personal task tracking, and schedule management
- **Group Workspaces** -- Collaborative documents, shared task boards, and coordinated calendars for study groups or project teams
- **Organization Workspaces** -- Structured management for student clubs, departments, or larger groups with role-based access

## Target Users

- University and college students managing coursework
- Study groups collaborating on projects
- Student organizations coordinating activities and documents

## Core Features (v0.1 MVP)

1. **Authentication** -- Email/password signup and login with JWT sessions
2. **Workspaces** -- Create and manage Personal, Group, or Organization workspaces
3. **Documents** -- Rich text editor with auto-save (1500ms debounce)
4. **Tasks** -- Kanban board and list view with drag-and-drop status updates
5. **Calendar** -- Month view displaying tasks by due date
6. **Dashboard** -- Overview of recent documents and upcoming tasks

## Current Version

**v0.1 (MVP)** -- Core workspace, document, task, and calendar functionality with authentication and basic access control.

---

Back to [[00-Index]]


---

# Tech Stack

## Frontend

| Technology | Version | Purpose |
|---|---|---|
| Next.js | 16.2.4 | Full-stack React framework (App Router) |
| React | 19 | UI component library |
| TypeScript | 5.x | Type-safe JavaScript |
| Tailwind CSS | 4 | Utility-first CSS framework |
| shadcn/ui | latest | Pre-built accessible UI components (Radix UI + Tailwind) |
| Lucide React | latest | Icon library |
| Tiptap | latest | Rich text editor (ProseMirror-based) |
| class-variance-authority | latest | Component variant management |
| clsx | latest | Conditional class joining |
| tailwind-merge | latest | Tailwind class deduplication |

### What Each Does

- **Next.js** -- The foundation. Provides routing (App Router), server-side rendering, Server Components, Server Actions, and the build pipeline. Everything runs through Next.js.
- **React 19** -- The UI library. Components, hooks, state management. Version 19 brings Server Components natively.
- **TypeScript** -- Adds static typing to JavaScript. Catches bugs at compile time, provides IDE autocompletion.
- **Tailwind CSS 4** -- Utility classes instead of writing CSS files. `className="flex items-center gap-2"` instead of custom CSS.
- **shadcn/ui** -- Pre-built, accessible components (buttons, dialogs, cards) that live in your codebase (not node_modules). Built on Radix UI primitives.
- **Lucide React** -- SVG icons as React components. `<Plus />`, `<Trash />`, `<FileText />`, etc.
- **Tiptap** -- Rich text editor built on ProseMirror. Headless (no forced UI), extension-based (add features as plugins).
- **class-variance-authority (CVA)** -- Defines component variants in a type-safe way (e.g., button sizes: sm/md/lg).
- **clsx** -- Conditionally joins class names: `clsx("base", isActive && "active")`.
- **tailwind-merge** -- Deduplicates conflicting Tailwind classes: `twMerge("p-4 p-2")` yields `"p-2"`.

## Backend

| Technology | Version | Purpose |
|---|---|---|
| Next.js Server Actions | -- | Data mutations (replaces REST API) |
| Next.js Server Components | -- | Server-side data fetching and rendering |
| Prisma ORM | 6.19.3 | Database client and schema management |
| bcryptjs | latest | Password hashing (10 rounds) |
| date-fns | latest | Date manipulation and formatting |

### What Each Does

- **Server Actions** -- TypeScript functions that run on the server but can be called from client components. They handle all data mutations (create, update, delete). No REST endpoints needed.
- **Server Components** -- React components that render on the server. They can directly query the database and never ship JavaScript to the browser.
- **Prisma ORM** -- Type-safe database client. Define your schema in `schema.prisma`, run migrations, and get auto-generated TypeScript types for all queries.
- **bcryptjs** -- Hashes passwords with a salt (10 rounds). Pure JavaScript implementation (no native bindings needed).
- **date-fns** -- Lightweight date utility library. Format dates, calculate differences, parse strings.

## Database

| Technology | Purpose |
|---|---|
| PostgreSQL (Supabase) | Primary relational data store |
| Prisma Migrate | Schema version control and migrations |
| Supabase Connection Pooler (PgBouncer) | Manages database connections for serverless |

### What Each Does

- **PostgreSQL** -- The actual database. Relational, ACID-compliant, battle-tested.
- **Supabase** -- Hosted PostgreSQL with extras (connection pooling, dashboard, backups). Orbit uses it purely as a PostgreSQL host -- no Supabase SDK.
- **Prisma Migrate** -- Tracks schema changes over time. Each migration is a SQL file that transforms the schema.
- **PgBouncer** -- Connection pooler. Serverless functions create many short-lived connections; PgBouncer multiplexes them into fewer persistent connections to PostgreSQL.

## Authentication

| Technology | Version | Purpose |
|---|---|---|
| Auth.js (next-auth) | v5 beta 31 | Authentication framework |
| JWT Sessions | -- | Stateless session management |
| Credentials Provider | -- | Email/password authentication |

### What Each Does

- **Auth.js** -- Handles the entire auth lifecycle: login, session creation, session validation, logout. Provides middleware integration and session helpers.
- **JWT Sessions** -- Sessions stored as encrypted tokens in cookies. No database lookup needed to verify a user is logged in.
- **Credentials Provider** -- The specific auth method used (email + password). Auth.js supports many providers (Google, GitHub, etc.) but Orbit currently uses only Credentials.

## Deployment

| Technology | Purpose |
|---|---|
| Vercel | Serverless hosting and global CDN |
| Vercel Edge Functions | Lightweight middleware execution |

### What Each Does

- **Vercel** -- Deploys Next.js apps as serverless functions. Each page/action becomes its own function that scales to zero when not in use.
- **Edge Functions** -- Run at CDN edge locations (closer to users). Used for the auth middleware (fast JWT checks before requests reach the server).

## Dev Tools

| Technology | Purpose |
|---|---|
| ESLint | Catches code quality issues and enforces style |
| Prisma Studio | Visual database browser (runs locally) |
| Next.js Dev Server | Hot-reload development with fast refresh |

---

Back to [[00-Index]]


---

# Architecture Pattern

## The Big Picture: No REST API

Orbit does **not** use a traditional REST API. There are no `/api/*` route handlers for data operations. Instead, the application uses:

- **Server Actions** for all data mutations (create, update, delete)
- **Server Components** for all data fetching (read)

This is a fundamentally different architecture from the typical "frontend calls backend API" pattern.

## How Data Flows

### Reading Data (Server Components)

```
Browser requests /workspaces
        |
        v
Next.js renders Server Component (app/(dashboard)/workspaces/page.tsx)
        |
        | Directly calls: getWorkspaces() from lib/actions/workspace.ts
        |
        v
Prisma queries PostgreSQL
        |
        v
Data returned to component
        |
        v
HTML rendered on server, sent to browser
```

The browser never makes a separate API call. The page component fetches its own data during server-side rendering.

### Writing Data (Server Actions)

```
User clicks "Create Workspace" (Client Component)
        |
        v
Calls Server Action: createWorkspace(formData)
        |
        | 1. Verify auth session (is user logged in?)
        | 2. Validate input (is the data correct?)
        | 3. Check access (does user have permission?)
        |
        v
Prisma Client (lib/prisma.ts)
        |
        v
PostgreSQL (Supabase)
        |
        v
revalidatePath("/workspaces") -- invalidate cached page
        |
        v
Next.js re-renders affected Server Components
        |
        v
Updated UI sent to browser
```

### Complete Request Lifecycle

```
Browser Request
      |
      v
Edge Middleware (auth.config.ts)
      |-- Is user logged in? (JWT check)
      |-- Is this a public route?
      |-- If unauthorized: redirect to /login
      |
      v
Server Component (page.tsx)
      |-- Fetches data via Server Actions or direct Prisma calls
      |-- Renders HTML
      |
      v
Client Components hydrate (interactive elements)
      |-- User interacts (click, drag, type)
      |-- Calls Server Action for mutations
      |
      v
Server Action executes
      |-- Verifies session
      |-- Validates data
      |-- Performs database operation
      |-- Calls revalidatePath()
      |
      v
Updated page re-renders
```

## Server Components vs Client Components

| Aspect | Server Components | Client Components |
|---|---|---|
| Directive | None (default) | `"use client"` at top of file |
| Runs where | Server only | Server (SSR) + Client (hydration) |
| Can access DB | Yes (directly) | No (must call Server Actions) |
| Ships JS to browser | No | Yes |
| Can use hooks | No | Yes (useState, useEffect, etc.) |
| Can handle events | No | Yes (onClick, onChange, etc.) |
| Can use browser APIs | No | Yes (window, document, etc.) |
| Best for | Data fetching, static UI | Interactive UI, forms, animations |

### When to Use Each

**Use Server Component when:**
- Displaying data from the database
- Rendering static or read-only content
- The component has no interactivity

**Use Client Component when:**
- Handling user input (forms, clicks, drag-and-drop)
- Managing local state (open/closed dialogs, form values)
- Using browser APIs (localStorage, window events)
- Using React hooks (useState, useEffect, useRef)

## Why This Pattern Works

1. **Type safety end-to-end** -- Server Actions are typed TypeScript functions. No API contracts to maintain, no request/response serialization.

2. **No API layer to maintain** -- No route handlers, no HTTP methods, no request parsing, no response formatting.

3. **Automatic CSRF protection** -- Server Actions include built-in CSRF tokens managed by the framework.

4. **Simplified caching** -- `revalidatePath()` tells Next.js to re-render affected pages with fresh data.

5. **Reduced bundle size** -- Server-only code (Prisma, bcrypt, etc.) never ships to the browser.

6. **Colocation** -- Data fetching logic lives right next to where the data is used.

---

Back to [[00-Index]]


---

# Project Structure

## Full Directory Tree

```
orbit/
├── app/                          # Next.js App Router (all pages/routes)
│   ├── page.tsx                  # Landing page (public, "/")
│   ├── layout.tsx                # Root layout (HTML shell, fonts, global providers)
│   ├── globals.css               # Global styles + Tailwind imports
│   │
│   ├── (auth)/                   # Route group: public authentication pages
│   │   ├── login/
│   │   │   └── page.tsx          # Login form ("/login")
│   │   └── signup/
│   │       └── page.tsx          # Registration form ("/signup")
│   │
│   └── (dashboard)/              # Route group: protected pages (requires login)
│       ├── layout.tsx            # Dashboard shell (sidebar + header)
│       ├── dashboard/
│       │   └── page.tsx          # Dashboard home ("/dashboard")
│       ├── workspaces/
│       │   ├── page.tsx          # Workspaces list ("/workspaces")
│       │   └── [workspaceId]/
│       │       ├── layout.tsx    # Workspace shell with navigation tabs
│       │       ├── page.tsx      # Workspace overview
│       │       ├── documents/
│       │       │   ├── page.tsx  # Documents list
│       │       │   └── [documentId]/
│       │       │       └── page.tsx  # Document editor (Tiptap)
│       │       ├── tasks/
│       │       │   └── page.tsx  # Task management (Kanban + List)
│       │       └── calendar/
│       │           └── page.tsx  # Calendar month view
│
├── components/                   # Reusable React components
│   ├── ui/                       # shadcn/ui base components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── select.tsx
│   │   ├── textarea.tsx
│   │   ├── badge.tsx
│   │   ├── tabs.tsx
│   │   └── dropdown-menu.tsx
│   ├── dashboard/                # Dashboard layout components
│   │   ├── sidebar.tsx           # Navigation sidebar
│   │   └── header.tsx            # Top bar with user info
│   ├── workspace/                # Workspace-related components
│   │   └── create-workspace-dialog.tsx
│   ├── documents/                # Document components
│   │   ├── create-document-button.tsx
│   │   └── document-card.tsx
│   ├── editor/                   # Rich text editor
│   │   ├── tiptap-editor.tsx     # Main editor component (client)
│   │   └── toolbar.tsx           # Formatting toolbar
│   ├── tasks/                    # Task management components
│   │   ├── kanban-board.tsx      # Drag-and-drop Kanban (client)
│   │   ├── task-card.tsx         # Individual task card
│   │   ├── task-list-view.tsx    # List/table view
│   │   ├── create-task-dialog.tsx
│   │   └── edit-task-dialog.tsx
│   └── calendar/                 # Calendar components
│       ├── month-view.tsx        # Month grid (client)
│       └── day-tasks-panel.tsx   # Tasks for selected day
│
├── lib/                          # Shared utilities and server logic
│   ├── prisma.ts                 # Prisma Client singleton
│   ├── utils.ts                  # Utility functions (cn helper)
│   └── actions/                  # Server Actions (data mutations)
│       ├── auth.ts               # signUp(), login()
│       ├── workspace.ts          # Workspace CRUD
│       ├── documents.ts          # Document CRUD
│       ├── tasks.ts              # Task CRUD
│       └── dashboard.ts          # Dashboard data aggregation
│
├── prisma/
│   ├── schema.prisma             # Database schema definition
│   └── migrations/               # SQL migration history
│
├── auth.config.ts                # Edge-compatible auth config (lightweight)
├── auth.ts                       # Full auth config (Prisma + bcrypt)
├── middleware.ts                  # Edge middleware (route protection)
│
├── next.config.ts                # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
├── package.json                  # Dependencies and scripts
└── .env                          # Environment variables (not in git)
```

## Key Concepts

### App Router

Next.js App Router uses the filesystem for routing:

- `app/page.tsx` serves `/`
- `app/dashboard/page.tsx` serves `/dashboard`
- `app/workspaces/[workspaceId]/page.tsx` serves `/workspaces/abc123`

Every `page.tsx` is a route. Every `layout.tsx` wraps its children.

### Route Groups

Folders wrapped in parentheses like `(auth)` and `(dashboard)` are **route groups**. They organize code without affecting URLs:

| File Path | URL |
|---|---|
| `app/(auth)/login/page.tsx` | `/login` |
| `app/(auth)/signup/page.tsx` | `/signup` |
| `app/(dashboard)/dashboard/page.tsx` | `/dashboard` |
| `app/(dashboard)/workspaces/page.tsx` | `/workspaces` |

The parenthesized folder name is invisible in the URL. This lets us apply different layouts:
- `(auth)` pages have no sidebar/header (simple centered forms)
- `(dashboard)` pages share a sidebar + header layout

### Dynamic Routes

Square brackets denote dynamic segments:

- `[workspaceId]` matches any workspace ID in the URL
- `[documentId]` matches any document ID

The value is passed as a `params` prop to the page component.

### Layouts

Layouts wrap their child routes and persist across navigation:

```
Root Layout (app/layout.tsx)
└── Dashboard Layout (app/(dashboard)/layout.tsx)  -- adds sidebar + header
    └── Workspace Layout (app/(dashboard)/workspaces/[workspaceId]/layout.tsx)  -- adds nav tabs
        └── Page Content (documents/page.tsx, tasks/page.tsx, etc.)
```

When navigating between pages within a workspace, only the page content re-renders. The layouts persist.

---

Back to [[00-Index]]


---

# Database Schema

## Entity Relationship Overview

```
User
 ├── creates Workspaces (one-to-many via createdById)
 ├── is member of Workspaces via WorkspaceMember (many-to-many join table)
 ├── creates Documents (one-to-many via createdById)
 ├── creates Tasks (one-to-many via createdById)
 └── is assigned Tasks (one-to-many via assigneeId)

Workspace
 ├── has Members via WorkspaceMember (one-to-many)
 ├── contains Documents (one-to-many)
 └── contains Tasks (one-to-many)

WorkspaceMember
 └── joins User and Workspace (many-to-many bridge with role)
```

## Models

### User

Represents a registered user account.

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | String | Primary key, cuid() | Unique identifier |
| email | String | Unique | Login email address |
| name | String | Required | Display name |
| password | String | Required | bcrypt-hashed password |
| createdAt | DateTime | Auto-set | Account creation timestamp |

**Relations:**
- Has many Workspaces (as creator)
- Has many WorkspaceMemberships
- Has many Documents (as creator)
- Has many Tasks (as creator)
- Has many Tasks (as assignee)

### Workspace

A container for documents and tasks. Can be Personal, Group, or Organization type.

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | String | Primary key, cuid() | Unique identifier |
| name | String | Required | Workspace display name |
| type | WorkspaceType | Required | PERSONAL, GROUP, or ORGANIZATION |
| createdAt | DateTime | Auto-set | Creation timestamp |
| createdById | String | FK to User | Who created this workspace |

**Relations:**
- Belongs to one User (creator)
- Has many WorkspaceMembers
- Has many Documents
- Has many Tasks

**Enums:**
```
WorkspaceType: PERSONAL | GROUP | ORGANIZATION
```

### WorkspaceMember

Join table connecting Users to Workspaces with a role. This enables many-to-many access control.

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | String | Primary key, cuid() | Unique identifier |
| workspaceId | String | FK to Workspace | Which workspace |
| userId | String | FK to User | Which user |
| role | MemberRole | Required | Permission level |

**Compound unique constraint:** `[workspaceId, userId]`
- A user can only have ONE membership per workspace
- Prevents duplicate memberships

**Enums:**
```
MemberRole: ADMIN | MEMBER | VIEWER
```

**Business rules:**
- When a workspace is created, the creator is automatically added as ADMIN
- Currently, roles are tracked but not enforced beyond membership (v0.1 limitation)

### Document

A rich text document within a workspace.

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | String | Primary key, cuid() | Unique identifier |
| workspaceId | String | FK to Workspace | Parent workspace |
| title | String | Required | Document title |
| content | String? | Nullable | JSON content from Tiptap editor |
| createdById | String | FK to User | Document author |
| updatedAt | DateTime | Auto-updated | Last modification time |
| createdAt | DateTime | Auto-set | Creation timestamp |

**Relations:**
- Belongs to one Workspace
- Belongs to one User (creator)

**Notes:**
- `content` stores Tiptap/ProseMirror JSON (not HTML)
- `content` is nullable (new documents start empty)
- `updatedAt` is auto-updated by Prisma on every save

### Task

A task/to-do item within a workspace, displayable in Kanban or list view.

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | String | Primary key, cuid() | Unique identifier |
| workspaceId | String | FK to Workspace | Parent workspace |
| title | String | Required | Task title |
| description | String? | Nullable | Task details |
| status | TaskStatus | Default: TODO | Current status |
| priority | TaskPriority | Default: MEDIUM | Priority level |
| dueDate | DateTime? | Nullable | Due date (shown in calendar) |
| assigneeId | String? | FK to User, nullable | Assigned user |
| createdById | String | FK to User | Task creator |
| createdAt | DateTime | Auto-set | Creation timestamp |

**Relations:**
- Belongs to one Workspace
- Belongs to one User (creator)
- Optionally belongs to one User (assignee)

**Enums:**
```
TaskStatus: TODO | IN_PROGRESS | DONE
TaskPriority: LOW | MEDIUM | HIGH
```

## How Models Connect (Visual)

```
┌──────────┐       ┌─────────────────┐       ┌───────────┐
│   User   │──────▶│ WorkspaceMember  │◀──────│ Workspace │
│          │ 1   * │  (role: ADMIN/   │ *   1 │           │
│          │       │   MEMBER/VIEWER) │       │           │
└──────────┘       └─────────────────┘       └───────────┘
     │                                             │
     │ creates                            contains │
     ▼                                             ▼
┌──────────┐                              ┌───────────┐
│ Document │                              │   Task    │
└──────────┘                              └───────────┘
```

---

Back to [[00-Index]]


---

# Authentication Flow

## Overview

Orbit uses **Auth.js v5** (formerly NextAuth) with a **Credentials provider** (email + password) and **JWT-based sessions** stored in encrypted cookies.

## End-to-End Flows

### 1. Signup

```
User fills signup form (name, email, password)
        |
        v
Form submits to signUp() Server Action
        |
        ├── Validates email format (regex check)
        ├── Checks if email already exists in database
        ├── Hashes password with bcrypt (10 salt rounds)
        ├── Creates User record in PostgreSQL
        |
        v
Redirects to /login with success message
```

### 2. Login

```
User fills login form (email, password)
        |
        v
Form submits to login() Server Action
        |
        ├── Calls signIn("credentials", { email, password })
        |       |
        |       v
        |   Credentials Provider authorize() function:
        |       ├── Finds user by email in database
        |       ├── Compares password with bcrypt.compare()
        |       ├── If valid: returns user object
        |       └── If invalid: throws error
        |
        v
Auth.js JWT callback fires:
        ├── Adds user.id to token
        |
        v
Auth.js creates encrypted JWT cookie
        |
        v
Redirects to /dashboard
```

### 3. Route Access (Every Request)

```
Browser requests any page
        |
        v
Edge Middleware (middleware.ts) intercepts
        |
        ├── Uses authConfig from auth.config.ts
        ├── Reads JWT from cookie
        ├── Calls authorized() callback:
        │       ├── Is user logged in? (!!auth?.user)
        │       ├── Is this a public path? (/, /login, /signup)
        │       ├── If not logged in AND not public: return false (redirect to /login)
        │       └── Otherwise: return true (allow access)
        |
        v
Request continues to the page
```

### 4. Server-Side Session Access

```
Server Component or Server Action needs user info
        |
        v
Calls auth() from auth.ts
        |
        ├── Decrypts JWT from cookie
        ├── Returns session object:
        │     {
        │       user: {
        │         id: "cuid...",
        │         email: "user@example.com",
        │         name: "User Name"
        │       }
        │     }
        |
        v
Uses session.user.id for database queries
```

## The Split Auth Config Pattern

This is one of the most important architectural decisions in Orbit.

### The Problem

Vercel Edge Functions (where middleware runs) have strict constraints:
- **1MB size limit** on the bundled code
- **Cannot use Node.js-specific APIs** (fs, crypto, native bindings)
- **Cannot import heavy libraries** (Prisma Client is ~2MB, bcrypt uses native code)

But middleware needs to check if users are authenticated on every request.

### The Solution: Two Files

**File 1: `auth.config.ts`** (Edge-compatible, lightweight)

```typescript
import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [],  // Empty! No credentials logic here
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      // Only checks: is user logged in? is route public?
      const isLoggedIn = !!auth?.user;
      const publicPaths = ["/", "/login", "/signup"];
      const isPublicPath = publicPaths.includes(nextUrl.pathname);
      if (!isLoggedIn && !isPublicPath) return false;
      return true;
    },
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.id = token.id as string;
      return session;
    },
  },
};
```

This file imports **nothing heavy**. No Prisma, no bcrypt, no database access.

**File 2: `auth.ts`** (Full server-side, Node.js only)

```typescript
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "./auth.config";

export const { auth, signIn, signOut, handlers } = NextAuth({
  ...authConfig,  // Spreads the lightweight config
  providers: [
    Credentials({
      async authorize(credentials) {
        // Full login logic: database lookup + password comparison
        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });
        if (!user) return null;
        const valid = await bcrypt.compare(credentials.password, user.password);
        if (!valid) return null;
        return user;
      },
    }),
  ],
});
```

This file runs only in Node.js serverless functions (Server Actions, Server Components).

**File 3: `middleware.ts`** (Imports only auth.config.ts)

```typescript
import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\..*).*)"],
};
```

### Why This Works

| Context | File Used | Can Access DB? | Bundle Size |
|---|---|---|---|
| Edge Middleware | auth.config.ts | No | Small (~50KB) |
| Server Actions | auth.ts | Yes | Large (includes Prisma) |
| Server Components | auth.ts | Yes | Large (includes Prisma) |

The middleware only needs to verify the JWT signature (which Auth.js handles internally). It does not need to look up users or compare passwords.

## JWT Token Contents

```typescript
{
  id: string;      // User database ID (added in jwt callback)
  email: string;   // User email
  name: string;    // User display name
  iat: number;     // Issued at (Unix timestamp)
  exp: number;     // Expires at (Unix timestamp)
  jti: string;     // JWT ID (unique token identifier)
}
```

The token is encrypted with `AUTH_SECRET` before being stored in the cookie. It cannot be read or tampered with by the client.

## Middleware Matcher

The middleware runs on all routes EXCEPT:
- `_next/static/*` -- Static assets (JS, CSS)
- `_next/image/*` -- Optimized images
- `favicon.ico` -- Browser icon
- `api/auth/*` -- Auth.js internal routes
- Any path with a file extension (`*.png`, `*.svg`, etc.)

---

Back to [[00-Index]]


---

# Server Actions & Data Flow

## What Are Server Actions?

Server Actions are async TypeScript functions that run **exclusively on the server**. They are defined with `"use server"` and can be called directly from Client Components as if they were local functions.

```typescript
// lib/actions/workspace.ts
"use server";

export async function createWorkspace(formData: FormData) {
  // This code ONLY runs on the server
  // It can access the database, file system, secrets, etc.
  // The client never sees this code
}
```

From a Client Component:
```typescript
"use client";
import { createWorkspace } from "@/lib/actions/workspace";

function CreateButton() {
  return <form action={createWorkspace}>...</form>;
}
```

## All Server Actions

### Authentication Actions (`lib/actions/auth.ts`)

#### `signUp(formData: FormData)`

**Purpose:** Register a new user account

**Flow:**
1. Extract name, email, password from FormData
2. Validate email format with regex
3. Check if email already exists
4. Hash password with bcrypt (10 rounds)
5. Create User record
6. Redirect to /login

**Access:** Public (no authentication required)

#### `login(formData: FormData)`

**Purpose:** Authenticate user and create session

**Flow:**
1. Extract email, password from FormData
2. Call `signIn("credentials", { email, password })`
3. Auth.js handles credential validation internally
4. On success: JWT cookie set, redirect to /dashboard
5. On failure: return error message

**Access:** Public (no authentication required)

---

### Workspace Actions (`lib/actions/workspace.ts`)

#### `createWorkspace(formData: FormData)`

**Purpose:** Create a new workspace and add creator as admin

**Flow:**
1. Verify authenticated session
2. Extract name and type from FormData
3. Create Workspace record
4. Create WorkspaceMember record (creator as ADMIN)
5. `revalidatePath("/workspaces")`
6. Return created workspace

**Access:** Authenticated users only

#### `getWorkspaces()`

**Purpose:** List all workspaces the current user is a member of

**Flow:**
1. Verify authenticated session
2. Query WorkspaceMember records for user
3. Include related Workspace data
4. Return workspace list

**Access:** Authenticated users only (returns only their workspaces)

#### `getWorkspaceById(id: string)`

**Purpose:** Get a single workspace with its members

**Flow:**
1. Verify authenticated session
2. Verify workspace membership
3. Query Workspace with members included
4. Return workspace data

**Access:** Authenticated + workspace member

---

### Document Actions (`lib/actions/documents.ts`)

#### `createDocument(workspaceId: string, title: string)`

**Purpose:** Create a new document in a workspace

**Flow:**
1. Verify authenticated session
2. Verify workspace membership
3. Create Document record (content starts as null)
4. `revalidatePath()`
5. Return created document

**Access:** Authenticated + workspace member

#### `updateDocument(id: string, data: { title?, content? })`

**Purpose:** Update document title and/or content (used by auto-save)

**Flow:**
1. Verify authenticated session
2. Find document, verify workspace membership
3. Update Document record
4. `revalidatePath()`

**Access:** Authenticated + workspace member

#### `deleteDocument(id: string)`

**Purpose:** Permanently delete a document

**Flow:**
1. Verify authenticated session
2. Find document, verify workspace membership
3. Delete Document record
4. `revalidatePath()`

**Access:** Authenticated + workspace member

#### `getDocuments(workspaceId: string)`

**Purpose:** List all documents in a workspace

**Access:** Authenticated + workspace member

#### `getDocumentById(id: string)`

**Purpose:** Get a single document with full content

**Access:** Authenticated + workspace member

---

### Task Actions (`lib/actions/tasks.ts`)

#### `createTask(formData: FormData)`

**Purpose:** Create a new task in a workspace

**Flow:**
1. Verify authenticated session
2. Extract workspaceId, title, description, priority, dueDate, assigneeId
3. Verify workspace membership
4. Create Task record
5. `revalidatePath()`

**Access:** Authenticated + workspace member

#### `updateTask(id: string, data: { title?, description?, priority?, dueDate?, assigneeId? })`

**Purpose:** Update task fields

**Access:** Authenticated + workspace member

#### `updateTaskStatus(id: string, status: TaskStatus)`

**Purpose:** Change task status (used by Kanban drag-and-drop)

**Flow:**
1. Verify authenticated session
2. Find task, verify workspace membership
3. Update status field only
4. `revalidatePath()`

**Access:** Authenticated + workspace member

#### `deleteTask(id: string)`

**Purpose:** Permanently delete a task

**Access:** Authenticated + workspace member

#### `getTasks(workspaceId: string)`

**Purpose:** List all tasks in a workspace

**Access:** Authenticated + workspace member

---

### Dashboard Actions (`lib/actions/dashboard.ts`)

#### `getRecentDocuments()`

**Purpose:** Get recently updated documents across all user workspaces

**Flow:**
1. Verify authenticated session
2. Find all workspaces user is a member of
3. Query recent documents from those workspaces
4. Return ordered by updatedAt

**Access:** Authenticated (scoped to user memberships)

#### `getUpcomingTasks()`

**Purpose:** Get tasks with upcoming due dates across all user workspaces

**Flow:**
1. Verify authenticated session
2. Find all workspaces user is a member of
3. Query tasks with future due dates
4. Return ordered by dueDate

**Access:** Authenticated (scoped to user memberships)

---

## The verifyWorkspaceAccess Pattern

Every workspace-scoped action follows the same security pattern:

```typescript
async function someWorkspaceAction(workspaceId: string) {
  // STEP 1: Authentication -- Is the user logged in?
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  // STEP 2: Authorization -- Is the user a member of this workspace?
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId: session.user.id,
      },
    },
  });

  if (!membership) {
    return { error: "Access denied" };
  }

  // STEP 3: Perform the operation
  // At this point we KNOW the user is authenticated AND authorized
  const result = await prisma.document.create({
    data: { workspaceId, createdById: session.user.id, ... }
  });

  // STEP 4: Invalidate cache so pages re-render with new data
  revalidatePath(`/workspaces/\/documents`);

  return result;
}
```

This pattern ensures:
- Even with a valid session, users cannot access workspaces they do not belong to
- The compound unique constraint `[workspaceId, userId]` makes the lookup efficient
- Defense in depth: middleware catches unauthenticated users, actions catch unauthorized users

---

Back to [[00-Index]]


---

# Component Architecture

## Organization Principles

Components are organized by **domain** (what feature they belong to), not by type:

```
components/
├── ui/          # Generic, reusable UI primitives (shadcn/ui)
├── dashboard/   # Dashboard-specific layout components
├── workspace/   # Workspace management components
├── documents/   # Document listing components
├── editor/      # Rich text editor components
├── tasks/       # Task management components
└── calendar/    # Calendar view components
```

## Server vs Client Components

### Server Components (No "use client" directive)

These render on the server and ship zero JavaScript to the browser:

| Component | Location | Purpose |
|---|---|---|
| All `page.tsx` files | `app/` | Fetch data, render pages |
| All `layout.tsx` files | `app/` | Wrap pages with shared UI |
| `document-card.tsx` | `components/documents/` | Display document metadata |
| `task-card.tsx` | `components/tasks/` | Display task metadata |

### Client Components (Has "use client" directive)

These ship JavaScript and can use interactivity:

| Component | Location | Why Client? |
|---|---|---|
| `tiptap-editor.tsx` | `components/editor/` | Rich text editing requires browser APIs |
| `toolbar.tsx` | `components/editor/` | Click handlers for formatting |
| `kanban-board.tsx` | `components/tasks/` | Drag-and-drop interaction |
| `create-task-dialog.tsx` | `components/tasks/` | Dialog state, form handling |
| `edit-task-dialog.tsx` | `components/tasks/` | Dialog state, form handling |
| `task-list-view.tsx` | `components/tasks/` | Interactive list with actions |
| `create-workspace-dialog.tsx` | `components/workspace/` | Dialog state, form handling |
| `create-document-button.tsx` | `components/documents/` | Click handler, loading state |
| `sidebar.tsx` | `components/dashboard/` | Navigation state, active route |
| `header.tsx` | `components/dashboard/` | User menu interaction |
| `month-view.tsx` | `components/calendar/` | Date selection state |
| `day-tasks-panel.tsx` | `components/calendar/` | Selected day state |

## The shadcn/ui Pattern

### What It Is

shadcn/ui is NOT a component library you install from npm. Instead:

1. You run `npx shadcn@latest add button`
2. It copies the component source code into `components/ui/button.tsx`
3. You own the code and can modify it freely

### How It Works

Each shadcn/ui component:
- Is built on **Radix UI** primitives (accessible, keyboard-navigable, ARIA-compliant)
- Is styled with **Tailwind CSS** classes
- Uses **class-variance-authority (CVA)** for variants

Example (`components/ui/button.tsx`):

```typescript
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent",
        ghost: "hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export function Button({ className, variant, size, ...props }) {
  return <button className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
```

### Usage in Feature Components

```typescript
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
```

## The `cn()` Utility

```typescript
// lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

**What it does:**
1. `clsx` -- Conditionally joins class names: `clsx("base", isActive && "active")`
2. `twMerge` -- Resolves Tailwind conflicts: `twMerge("p-4 p-2")` becomes `"p-2"`

**Used everywhere** for composing classes:
```typescript
<div className={cn("p-4 rounded-lg", isSelected && "ring-2 ring-primary")}>
```

## Key Component Patterns

### Debounced Auto-Save (Document Editor)

```typescript
// components/editor/tiptap-editor.tsx (simplified)
"use client";

export function TiptapEditor({ document }) {
  const pendingContentRef = useRef(null);
  const timeoutRef = useRef(null);

  const handleUpdate = ({ editor }) => {
    // Store pending content
    pendingContentRef.current = editor.getJSON();

    // Debounce: wait 1500ms after last edit before saving
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      saveDocument(pendingContentRef.current);
      pendingContentRef.current = null;
    }, 1500);
  };

  // Flush on unmount (navigation away)
  useEffect(() => {
    return () => {
      if (pendingContentRef.current) {
        saveDocument(pendingContentRef.current);
      }
    };
  }, []);

  // Warn on browser close with unsaved changes
  useEffect(() => {
    const handler = (e) => {
      if (pendingContentRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);
}
```

### Optimistic UI (Kanban Board)

```typescript
// components/tasks/kanban-board.tsx (simplified)
"use client";

export function KanbanBoard({ tasks }) {
  const [localTasks, setLocalTasks] = useState(tasks);

  const handleDrop = async (taskId, newStatus) => {
    // OPTIMISTIC: Move card immediately in local state
    const previousTasks = [...localTasks];
    setLocalTasks(tasks =>
      tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
    );

    // Call server action in background
    const result = await updateTaskStatus(taskId, newStatus);

    // REVERT on error
    if (result?.error) {
      setLocalTasks(previousTasks);
    }
  };
}
```

---

Back to [[00-Index]]


---

# Key Technical Decisions

## Why Server Actions Instead of REST API?

| Consideration | REST API | Server Actions |
|---|---|---|
| Boilerplate | Route handlers, fetch calls, parsing | Just call a function |
| Type safety | Need codegen (OpenAPI, tRPC) | Native TypeScript end-to-end |
| CSRF | Manual tokens/middleware | Built-in by framework |
| Bundle size | API client code ships to browser | Server code stays on server |
| Caching | Manual invalidation logic | `revalidatePath()` |
| Error handling | HTTP status codes, try/catch | Return values, try/catch |

**Decision:** For a Next.js 16 app with no external API consumers, Server Actions eliminate an entire layer of complexity with no downsides.

**Trade-off:** If Orbit ever needs a mobile app or third-party integrations, we would need to add API routes alongside Server Actions.

## Why Tiptap for the Rich Text Editor?

**Alternatives considered:**
- **Slate.js** -- More low-level, harder to get started, less maintained
- **Quill** -- Opinionated UI, harder to customize
- **Draft.js** -- Facebook deprecated it
- **ContentEditable + custom** -- Too much effort for an MVP
- **Lexical** -- Good but newer, less ecosystem

**Why Tiptap won:**
1. **Headless** -- No forced UI. We can style it to match shadcn/ui perfectly
2. **Extension-based** -- Add features as plugins (task lists, code blocks, etc.)
3. **ProseMirror foundation** -- Battle-tested, used by Notion, Confluence, etc.
4. **React integration** -- First-class React support with `useEditor` hook
5. **JSON output** -- Stores structured data, not HTML strings (easier to transform later)
6. **Active community** -- Well-documented, regularly updated

## Why Supabase (PostgreSQL)?

**Alternatives considered:**
- **PlanetScale (MySQL)** -- Good but MySQL; Prisma works better with PostgreSQL features
- **Neon (PostgreSQL)** -- Excellent, but Supabase offers more out of the box
- **Railway** -- Simple but less mature connection pooling
- **SQLite (local)** -- No connection pooling issues, but not production-ready for multi-user
- **MongoDB** -- Not relational; workspace/member/document relationships are inherently relational

**Why Supabase won:**
1. **Managed PostgreSQL** -- No ops burden
2. **Built-in PgBouncer** -- Solves serverless connection pooling without extra infrastructure
3. **Generous free tier** -- 500MB storage, 2 projects free
4. **Direct SQL access** -- Not locked into a proprietary SDK; Prisma connects directly
5. **Easy migration** -- Standard PostgreSQL; can move to any Postgres host later
6. **Dashboard** -- Built-in SQL editor, logs, and monitoring

## Why Split Auth Config (auth.config.ts vs auth.ts)?

**The constraint:** Vercel Edge Functions have a ~1MB bundle size limit and cannot run Node.js native modules.

**The problem:** Auth.js with Prisma + bcrypt exceeds 2MB and uses Node.js APIs.

**The solution:** Split into two files:
- `auth.config.ts` -- Lightweight config for Edge (JWT verification only)
- `auth.ts` -- Full config for Node.js (database queries + password hashing)

**Why not just skip middleware?** Without middleware, unauthenticated users would hit Server Components that try to fetch data, get errors, then redirect. Middleware provides instant redirects without wasting server resources.

## Why JWT Sessions (Not Database Sessions)?

| Consideration | JWT Sessions | Database Sessions |
|---|---|---|
| Speed | No DB query per request | DB query every request |
| Scalability | Stateless, no shared state | Need shared session store |
| Edge compatible | Yes (just decrypt token) | No (needs DB access) |
| Revocation | Cannot instantly revoke | Can delete from DB |
| Storage | Cookie (4KB limit) | Database row |

**Decision:** JWT for the MVP. The inability to instantly revoke sessions is acceptable because:
- Users can still "log out" (clears cookie)
- Sessions expire automatically
- No admin panel that needs to force-logout users yet

## Why Prisma ORM?

**Alternatives considered:**
- **Drizzle ORM** -- Lighter, SQL-first approach, but less mature tooling
- **Knex.js** -- Query builder, not a full ORM; no auto-generated types
- **Raw SQL** -- Maximum control but no type safety, no migrations
- **TypeORM** -- Heavy, decorator-based, less Next.js-friendly

**Why Prisma won:**
1. **Type-safe queries** -- Auto-generated TypeScript types from schema
2. **Declarative schema** -- Single source of truth for database structure
3. **Migrations** -- Automatic SQL generation for schema changes
4. **Prisma Studio** -- Visual database browser for development
5. **Serverless support** -- Connection pooling compatibility, singleton pattern
6. **Developer experience** -- Excellent autocomplete, error messages, documentation

## Why shadcn/ui (Not a Component Library)?

**Alternatives considered:**
- **Material UI (MUI)** -- Heavy, opinionated design, hard to customize
- **Chakra UI** -- Good but adds runtime overhead
- **Ant Design** -- Enterprise-focused, large bundle
- **Headless UI** -- Too low-level, no pre-built components
- **Radix UI alone** -- No styling; we would build shadcn/ui ourselves

**Why shadcn/ui won:**
1. **Own the code** -- Components live in your project, not node_modules
2. **Fully customizable** -- Change anything without fighting the library
3. **Accessible by default** -- Built on Radix UI primitives (ARIA, keyboard, focus)
4. **Tailwind native** -- No runtime CSS-in-JS overhead
5. **Copy-paste model** -- Only include components you actually use (no tree-shaking needed)
6. **Beautiful defaults** -- Looks professional out of the box

## Why Tailwind CSS 4?

**Alternatives considered:**
- **CSS Modules** -- Scoped but verbose, no utilities
- **Styled Components** -- Runtime overhead, not SSR-friendly
- **Vanilla CSS** -- No utilities, hard to maintain consistency
- **UnoCSS** -- Good alternative, but Tailwind has larger ecosystem

**Why Tailwind won:**
1. **Utility-first** -- Build any design without writing CSS files
2. **Consistent spacing/colors** -- Design tokens built in
3. **Purges unused CSS** -- Production bundle only includes used classes
4. **Works perfectly with React/Next.js** -- No setup friction
5. **shadcn/ui requires it** -- The component system is built on Tailwind

---

Back to [[00-Index]]


---

# Security Model

## Defense in Depth

Orbit uses multiple layers of security. If one layer fails, the next catches it.

```
Layer 1: Edge Middleware (route-level protection)
   |
   v
Layer 2: Server Action Authentication (session verification)
   |
   v
Layer 3: Workspace Access Control (membership check)
   |
   v
Layer 4: Password Security (bcrypt hashing)
   |
   v
Layer 5: CSRF Protection (framework-level tokens)
   |
   v
Layer 6: Input Validation (format and constraint checks)
```

## Layer 1: Edge Middleware

**What it does:** Intercepts every non-static request and checks for a valid JWT session.

**How it works:**
```typescript
// middleware.ts
// Runs at the CDN edge before requests reach the server

export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\..*).*)"],
};
```

**Rules:**
- Public paths (`/`, `/login`, `/signup`): Always allowed
- Everything else: Requires valid JWT in cookie
- If no valid JWT: Redirect to `/login`

**What it catches:** Unauthenticated users trying to access protected pages directly via URL.

## Layer 2: Server Action Authentication

**What it does:** Every server action verifies the session independently.

```typescript
const session = await auth();
if (!session?.user?.id) {
  return { error: "Unauthorized" };
}
```

**Why this matters:** Server Actions can theoretically be called directly (via POST request). Even if middleware is somehow bypassed, actions refuse to execute without a valid session.

**What it catches:** Direct API calls without authentication, expired sessions.

## Layer 3: Workspace Access Control

**What it does:** Verifies the user is a member of the specific workspace they are trying to access.

```typescript
const membership = await prisma.workspaceMember.findUnique({
  where: {
    workspaceId_userId: {
      workspaceId,
      userId: session.user.id,
    },
  },
});
if (!membership) {
  return { error: "Access denied" };
}
```

**What it catches:** Authenticated users trying to access workspaces they do not belong to (e.g., changing a workspace ID in the URL or in a request).

**Efficiency:** The compound unique index on `[workspaceId, userId]` makes this lookup O(1).

## Layer 4: Password Security

**Hashing:**
```typescript
// On signup
const hashedPassword = await bcrypt.hash(password, 10);
// Stored in database (original password is never saved)
```

**Comparison:**
```typescript
// On login
const isValid = await bcrypt.compare(inputPassword, storedHash);
// Timing-safe comparison (no early exit on first wrong byte)
```

**Properties:**
- 10 salt rounds (each hash takes ~100ms -- slow enough to deter brute force)
- Each password gets a unique salt (identical passwords produce different hashes)
- One-way: cannot reverse a hash back to the original password
- Timing-safe: comparison time does not reveal how many characters matched

## Layer 5: CSRF Protection

**How it works:** Next.js Server Actions automatically include CSRF tokens. When a Client Component calls a Server Action, the framework includes a token that proves the request originated from the legitimate application.

**What it prevents:** Cross-site request forgery -- where a malicious website tricks the user's browser into making requests to Orbit while the user is logged in.

**No additional configuration needed.** This is built into the Server Actions mechanism.

## Layer 6: Input Validation

### Email Validation
```typescript
// In signUp() action
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) {
  return { error: "Invalid email format" };
}
```

### Required Fields
```typescript
if (!title || !workspaceId) {
  return { error: "Title and workspace are required" };
}
```

### Database Constraints (Final Safety Net)
- Unique email constraint prevents duplicate accounts
- Foreign key constraints prevent orphaned records
- Non-nullable fields prevent empty required data

## What Is NOT Protected (v0.1 Limitations)

| Gap | Risk | Planned Fix |
|---|---|---|
| No rate limiting | Brute force login attempts | Add rate limiter in v0.2 |
| No role enforcement | VIEWER can edit (only membership checked) | Enforce roles in v0.2 |
| No session revocation | Cannot force-logout a user | Add session blacklist or switch to DB sessions |
| No audit logging | Cannot track who did what | Add audit trail in v0.3 |
| No input sanitization | Potential XSS in document content | Tiptap sanitizes by default; add CSP headers |

## Security Headers

Currently handled by Vercel defaults:
- `X-Frame-Options: DENY` (prevents clickjacking)
- `X-Content-Type-Options: nosniff` (prevents MIME sniffing)
- `Strict-Transport-Security` (forces HTTPS)

---

Back to [[00-Index]]


---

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


---

# Development Workflow

## Prerequisites

- **Node.js** 18+ (recommended: 22 LTS)
- **npm** 9+
- **Git**
- A **Supabase** project (free tier works)

## Initial Setup

```bash
# 1. Clone the repository
git clone <repo-url>
cd orbit

# 2. Install dependencies
npm install
# This also runs "postinstall" which generates the Prisma Client

# 3. Set up environment variables
cp .env.example .env
```

Edit `.env` with your values:
```bash
# Get these from Supabase Dashboard > Settings > Database
DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres"

# Generate with: openssl rand -base64 32
AUTH_SECRET="your-random-secret-here"

# Required for local dev with Auth.js
AUTH_TRUST_HOST=true
```

```bash
# 4. Run database migrations
npx prisma migrate dev
# This creates all tables in your Supabase database

# 5. Start the dev server
npm run dev
# Open http://localhost:3000
```

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Production build (includes `prisma generate`) |
| `npm run start` | Start production server (after build) |
| `npm run lint` | Run ESLint to check code quality |

## Database Operations

```bash
# Create a migration after changing schema.prisma
npx prisma migrate dev --name add-user-avatar

# Reset database (drops all data, re-runs all migrations)
npx prisma migrate reset

# Open visual database browser
npx prisma studio
# Opens at http://localhost:5555

# Regenerate Prisma Client (after pulling schema changes)
npx prisma generate

# View migration status
npx prisma migrate status
```

## Adding a New Feature

### Example: Adding a "Notes" Feature

**Step 1: Schema Change**

Edit `prisma/schema.prisma`:
```prisma
model Note {
  id          String   @id @default(cuid())
  workspaceId String
  title       String
  body        String?
  createdById String
  createdAt   DateTime @default(now())

  workspace   Workspace @relation(fields: [workspaceId], references: [id])
  createdBy   User      @relation(fields: [createdById], references: [id])
}
```

Run migration:
```bash
npx prisma migrate dev --name add-notes
```

**Step 2: Server Action**

Create `lib/actions/notes.ts`:
```typescript
"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createNote(workspaceId: string, title: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  // Verify workspace access
  const membership = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId: session.user.id } },
  });
  if (!membership) return { error: "Access denied" };

  const note = await prisma.note.create({
    data: { workspaceId, title, createdById: session.user.id },
  });

  revalidatePath(`/workspaces/${workspaceId}/notes`);
  return note;
}
```

**Step 3: Page**

Create `app/(dashboard)/workspaces/[workspaceId]/notes/page.tsx`:
```typescript
import { getNotes } from "@/lib/actions/notes";

export default async function NotesPage({ params }: { params: { workspaceId: string } }) {
  const notes = await getNotes(params.workspaceId);
  return <div>{/* render notes */}</div>;
}
```

**Step 4: Verify**
```bash
npm run build && npm run lint
```

## Code Conventions

### File Naming
- Components: `kebab-case.tsx` (e.g., `create-task-dialog.tsx`)
- Actions: `camelCase` function names in `kebab-case.ts` files
- Pages: always `page.tsx`
- Layouts: always `layout.tsx`

### Component Patterns
- **Server Component** by default (no directive)
- Add `"use client"` only when needed (state, effects, events)
- Import shadcn/ui from `@/components/ui/`
- Use `cn()` for conditional classes

### Server Action Patterns
- Always start with `"use server"` directive
- Always verify `auth()` session first
- Always verify workspace membership for scoped actions
- Always call `revalidatePath()` after mutations
- Return objects with `error` field on failure

### Import Aliases
```typescript
import { something } from "@/lib/utils";      // @ = project root
import { Button } from "@/components/ui/button";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
```

## Debugging Tips

### Prisma Queries
```bash
# See all SQL queries in console
# Add to prisma client instantiation:
new PrismaClient({ log: ["query"] })
```

### Auth Issues
- Check `AUTH_SECRET` is set in `.env`
- Check `AUTH_TRUST_HOST=true` is set
- Clear cookies in browser and try again
- Check server console for Auth.js errors

### Build Issues
```bash
# Clean build
rm -rf .next
npm run build
```

---

Back to [[00-Index]]


---

# Current Limitations & Future Roadmap

## Current Limitations (v0.1 MVP)

### What Is Not Built Yet

| Limitation | Impact | Workaround |
|---|---|---|
| No real-time collaboration | Users cannot edit documents simultaneously | Refresh to see changes from others |
| No file uploads | Documents are text-only | Use external links for images |
| No notifications | No alerts for assignments or changes | Check dashboard manually |
| No workspace invitations | Cannot invite users by email | Members added programmatically |
| Single auth provider | Only email/password login | No Google/GitHub SSO |
| No full-text search | Cannot search across content | Browse manually |
| No role enforcement | VIEWER role can still edit | Only membership is checked |
| No audit log | No history of changes | No way to track edits |
| No offline support | Requires internet connection | Data lost without connection |
| No mobile optimization | Usable but not optimized | Desktop-first experience |
| No data export | Cannot export to PDF/MD | Copy-paste content |
| No version history | Cannot undo document changes | Manual backups only |

### Technical Debt

- No automated tests (unit, integration, or E2E)
- No error boundary components (unhandled errors show blank pages)
- No loading skeletons (pages flash during navigation)
- No pagination (all documents/tasks loaded at once)
- No image optimization in documents
- No rate limiting on auth endpoints

---

## v0.2 -- Collaboration & Invitations

**Theme:** Multi-user workspace collaboration

### Planned Features

- **Invitation System**
  - Invite users by email
  - Accept/reject invitation flow
  - Pending invitation list
  - Invitation expiry

- **Role Enforcement**
  - ADMIN: Full access (edit settings, manage members, delete workspace)
  - MEMBER: Read/write documents and tasks
  - VIEWER: Read-only access to all content

- **Activity Feed**
  - Per-workspace activity timeline
  - "User X created document Y" events
  - "User X moved task Y to Done" events

- **Email Notifications**
  - Workspace invitation emails
  - Task assignment notifications
  - Optional digest emails (daily/weekly)

### Technical Work
- Add invitation model to database schema
- Build notification queue (or use Supabase Edge Functions)
- Add role checks to all server actions
- Build activity logging middleware

---

## v0.3 -- Enhanced Editor & Search

**Theme:** Power user document features

### Planned Features

- **Image Uploads**
  - Drag-and-drop images into documents
  - Supabase Storage for file hosting
  - Image optimization and thumbnails

- **Document Templates**
  - Meeting notes template
  - Project brief template
  - Study guide template
  - Custom user templates

- **Full-Text Search**
  - Search across all documents and tasks
  - Fuzzy matching
  - Filter by workspace, date, author
  - Keyboard shortcut (Cmd+K) to open search

- **Document Version History**
  - View previous versions of a document
  - Restore to any previous version
  - Diff view between versions

- **Comments**
  - Inline comments on document text
  - Comment threads with replies
  - Resolve/unresolve comments

### Technical Work
- Integrate Supabase Storage for files
- Add PostgreSQL full-text search indexes
- Build version tracking model (document snapshots)
- Tiptap comment extension integration

---

## v1.0 -- Real-time & Polish

**Theme:** Production-ready collaborative platform

### Planned Features

- **Real-time Collaborative Editing**
  - Multiple users editing same document simultaneously
  - Cursor presence (see where others are editing)
  - Conflict resolution (CRDT via Yjs or operational transform)
  - Options: Yjs + Supabase Realtime, or Liveblocks

- **Presence Indicators**
  - See who is online in a workspace
  - See who is viewing/editing a specific document
  - Typing indicators

- **In-App Notification Center**
  - Bell icon with unread count
  - Notification drawer/panel
  - Mark as read/unread
  - Notification preferences

- **OAuth Providers**
  - Google login
  - GitHub login
  - Link multiple providers to one account

- **Mobile-Responsive Redesign**
  - Bottom navigation on mobile
  - Touch-friendly interactions
  - Responsive document editor
  - PWA support (installable)

- **Dark Mode**
  - System preference detection
  - Manual toggle
  - Persistent preference

### Technical Work
- Integrate Yjs or Liveblocks for CRDT
- Set up WebSocket infrastructure (or Supabase Realtime channels)
- Add OAuth providers to Auth.js config
- Responsive design pass on all components
- CSS variables for theme switching

---

## v2.0 -- Platform Features

**Theme:** Extensibility and ecosystem

### Planned Features

- **Public API**
  - REST API for external integrations
  - API key management
  - Rate limiting
  - OpenAPI documentation

- **Webhooks**
  - Document created/updated/deleted events
  - Task status change events
  - Member joined/left events
  - Custom webhook endpoints

- **Calendar Sync**
  - Google Calendar two-way sync
  - Outlook/Microsoft 365 sync
  - Import/export .ics files

- **AI Features**
  - Document summarization
  - Auto-extract tasks from meeting notes
  - Smart suggestions (related documents, recommended assignees)
  - Natural language task creation

- **Custom Workspace Templates**
  - Pre-built workspace structures for common use cases
  - "Course Project" template (documents + task board + timeline)
  - "Student Club" template (meeting notes + member directory + events)
  - User-created templates

- **Analytics Dashboard**
  - Task completion trends
  - Team productivity metrics
  - Document activity heatmap
  - Individual contribution tracking

- **Export**
  - Export documents as PDF
  - Export documents as Markdown
  - Export tasks as CSV
  - Workspace data export (GDPR compliance)

### Technical Work
- Build API layer alongside Server Actions
- Implement webhook delivery system with retries
- OAuth connections to Google/Microsoft
- AI integration (OpenAI API or similar)
- PDF generation service
- Analytics data aggregation pipeline

---

## Version Timeline (Estimated)

| Version | Target | Status |
|---|---|---|
| v0.1 (MVP) | Completed | Done |
| v0.2 | TBD | Planning |
| v0.3 | TBD | Future |
| v1.0 | TBD | Future |
| v2.0 | TBD | Future |

---

Back to [[00-Index]]


---

