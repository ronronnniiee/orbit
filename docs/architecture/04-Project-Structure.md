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
