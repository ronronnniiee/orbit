# Project Structure & Conventions

> **Back to:** [[00-index]]

---

## Overview

Orbit follows Next.js App Router conventions with a well-organized folder structure. The project uses a **flat-but-grouped** approach — files are grouped by feature/domain rather than by type (no separate `controllers/`, `services/`, `models/` folders).

---

## Complete Directory Tree

```
orbit/
├── .agents/                    # AI agent task configurations
│   └── tasks/
│       ├── task-orbit-mvp/    # MVP feature specs
│       └── task-redesign-landing-page/
│
├── app/                        # Next.js App Router (pages & layouts)
│   ├── (auth)/                # Route group: authentication pages
│   │   ├── layout.tsx         # Centered card layout for auth forms
│   │   ├── login/
│   │   │   └── page.tsx       # Login page (client component)
│   │   └── signup/
│   │       └── page.tsx       # Signup page (client component)
│   │
│   ├── (dashboard)/           # Route group: protected application
│   │   ├── layout.tsx         # Sidebar + Header layout (server component)
│   │   ├── dashboard/
│   │   │   └── page.tsx       # Main dashboard overview
│   │   └── workspaces/
│   │       ├── page.tsx       # Workspace listing
│   │       └── [workspaceId]/
│   │           ├── layout.tsx # Workspace-specific layout
│   │           ├── page.tsx   # Workspace overview
│   │           ├── tasks/
│   │           │   ├── page.tsx              # Server: fetch tasks
│   │           │   └── tasks-page-client.tsx # Client: interactive UI
│   │           ├── documents/
│   │           │   ├── page.tsx              # Document listing
│   │           │   └── [documentId]/
│   │           │       └── page.tsx          # Document editor page
│   │           └── calendar/
│   │               ├── page.tsx              # Server: fetch tasks for calendar
│   │               └── calendar-page-client.tsx # Client: interactive calendar
│   │
│   ├── api/                   # API routes (minimal — only Auth.js)
│   │   └── auth/
│   │       └── [...nextauth]/
│   │           └── route.ts   # Auth.js GET/POST handlers
│   │
│   ├── layout.tsx             # Root layout (fonts, metadata, globals)
│   ├── page.tsx               # Landing page (public)
│   ├── globals.css            # Tailwind + theme CSS variables
│   └── favicon.ico            # App favicon
│
├── components/                # Shared React components
│   ├── ui/                    # Base UI primitives (shadcn/ui)
│   │   ├── avatar.tsx
│   │   ├── badge.tsx
│   │   ├── button.tsx
│   │   ├── calendar.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── form-message.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── popover.tsx
│   │   ├── select.tsx
│   │   ├── separator.tsx
│   │   ├── tabs.tsx
│   │   └── textarea.tsx
│   │
│   ├── landing/               # Landing page sections
│   │   ├── header.tsx         # Navigation bar
│   │   ├── hero.tsx           # Hero section
│   │   ├── what-is-orbit.tsx  # Product explanation
│   │   ├── benefits.tsx       # Feature benefits
│   │   ├── who-is-it-for.tsx  # Target audience
│   │   ├── testimonials.tsx   # Social proof
│   │   ├── contact.tsx        # Contact form/CTA
│   │   └── footer.tsx         # Page footer
│   │
│   ├── dashboard/             # Dashboard chrome components
│   │   ├── sidebar.tsx        # Navigation sidebar
│   │   └── header.tsx         # Top header bar
│   │
│   ├── tasks/                 # Task feature components
│   │   ├── kanban-board.tsx   # Drag-and-drop Kanban view
│   │   ├── task-list-view.tsx # Table/list view of tasks
│   │   ├── task-card.tsx      # Individual task card
│   │   ├── create-task-dialog.tsx # New task form dialog
│   │   └── edit-task-dialog.tsx   # Edit task form dialog
│   │
│   ├── documents/             # Document feature components
│   │   ├── document-card.tsx  # Document preview card
│   │   └── create-document-button.tsx # New document button
│   │
│   ├── calendar/              # Calendar feature components
│   │   ├── month-view.tsx     # Monthly calendar grid
│   │   └── day-tasks-panel.tsx # Selected day's tasks
│   │
│   └── editor/                # Rich text editor
│       ├── tiptap-editor.tsx  # Main editor component (auto-save)
│       └── toolbar.tsx        # Formatting toolbar
│
├── lib/                       # Shared utilities and server logic
│   ├── prisma.ts              # Prisma client singleton
│   ├── utils.ts               # cn() utility for className merging
│   └── actions/               # Server Actions (backend logic)
│       ├── auth.ts            # signUp, login
│       ├── dashboard.ts       # getRecentDocuments, getUpcomingTasks
│       ├── documents.ts       # Document CRUD
│       ├── tasks.ts           # Task CRUD
│       └── workspace.ts       # Workspace CRUD + membership
│
├── prisma/                    # Database schema
│   └── schema.prisma          # Prisma schema (models + config)
│
├── types/                     # TypeScript type declarations
│   └── next-auth.d.ts         # Session type augmentation
│
├── public/                    # Static assets (served at root)
│
├── .env.example               # Environment variable template
├── .gitignore                 # Git ignore rules
├── auth.config.ts             # Auth.js config (Edge-compatible)
├── auth.ts                    # Auth.js full setup (with provider)
├── middleware.ts              # Route protection middleware
├── next.config.ts             # Next.js configuration
├── package.json               # Dependencies and scripts
├── postcss.config.mjs         # PostCSS config (Tailwind CSS 4)
├── tsconfig.json              # TypeScript configuration
├── AGENTS.md                  # AI coding agent instructions
├── CLAUDE.md                  # Claude-specific project context
└── README.md                  # Project documentation
```

---

## Naming Conventions

### Files

| Pattern | Usage | Example |
|---------|-------|---------|
| `kebab-case.tsx` | All component files | `kanban-board.tsx`, `create-task-dialog.tsx` |
| `kebab-case.ts` | Utility and action files | `workspace.ts`, `utils.ts` |
| `page.tsx` | Next.js page components | Always named `page.tsx` (convention) |
| `layout.tsx` | Next.js layout components | Always named `layout.tsx` (convention) |
| `*-client.tsx` | Client component wrappers for pages | `tasks-page-client.tsx` |
| `route.ts` | API route handlers | `route.ts` |

### Components

| Pattern | Example | Notes |
|---------|---------|-------|
| PascalCase exports | `export function KanbanBoard()` | React component convention |
| Props interface | `interface KanbanBoardProps {}` | Named `ComponentNameProps` |
| Feature grouping | `components/tasks/kanban-board.tsx` | Grouped by domain |

### Server Actions

| Pattern | Example | Notes |
|---------|---------|-------|
| camelCase functions | `createTask`, `getDocuments` | Standard function naming |
| CRUD prefixes | `create*`, `get*`, `update*`, `delete*` | Verb-first naming |
| State interfaces | `interface AuthState {}` | Suffixed with `State` |

---

## Key Conventions

### 1. Route Groups for Layout Separation

```
app/
├── (auth)/        ← Clean layout (centered card)
│   └── layout.tsx
└── (dashboard)/   ← Full layout (sidebar + header)
    └── layout.tsx
```

Parenthesized folders create layout boundaries without affecting the URL structure.

### 2. Server/Client Component Split Pattern

For pages that need both data fetching AND interactivity:

```
page.tsx (Server Component)
  └── fetches data via Server Actions
  └── renders *-page-client.tsx with data as props

*-page-client.tsx (Client Component)
  └── "use client"
  └── receives data as props
  └── handles state, events, drag-and-drop
```

### 3. Co-located Server Actions

Server actions are NOT co-located with pages. They live in `lib/actions/` and are organized by domain:
- One file per domain entity (auth, tasks, documents, workspace)
- All actions in a file share the same `"use server"` directive
- Helper functions (like `verifyWorkspaceAccess`) are defined within the same file

### 4. UI Components are "Dumb"

Components in `components/ui/` are purely presentational:
- They accept props and render UI
- They have no knowledge of business logic
- They don't import Server Actions or Prisma
- They are composable building blocks

### 5. Path Aliases

TypeScript path alias `@/*` maps to the project root:
```json
// tsconfig.json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

Usage:
```tsx
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
```

---

## Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `next dev` | Start development server (hot reload) |
| `build` | `prisma generate && next build` | Generate Prisma client + build for production |
| `start` | `next start` | Start production server |
| `lint` | `eslint` | Run ESLint |
| `postinstall` | `prisma generate` | Auto-generate Prisma client after `npm install` |

---

## TypeScript Configuration

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "strict": true,
    "noEmit": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  }
}
```

Key settings:
- `strict: true` — Full TypeScript strict mode
- `moduleResolution: "bundler"` — Modern resolution (Next.js 13+ recommendation)
- `incremental: true` — Faster subsequent builds
- `noEmit: true` — Next.js handles compilation; TypeScript only type-checks

---

## What's NOT in the Project

| Missing Item | Reason |
|--------------|--------|
| `tailwind.config.ts` | Tailwind CSS 4 uses CSS-first config (`@theme inline`) |
| `components.json` | shadcn/ui CLI config (components are already generated) |
| `/src` directory | Next.js App Router uses root-level `app/` by default |
| Test files | No testing framework configured yet |
| Docker/Dockerfile | Designed for Vercel serverless deployment |
| `.env` file | Only `.env.example` is committed (secrets stay local) |
| State management library | Server Components + local state is sufficient |
| API client (axios/fetch) | Server Actions eliminate the need |

---

*Next: [[06-deployment-and-configuration]] — How to deploy and configure the application*
