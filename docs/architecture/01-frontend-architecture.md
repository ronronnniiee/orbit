# Frontend Architecture

> **Back to:** [[00-index]]

---

## Overview

Orbit's frontend is built with **React 19** on the **Next.js 16 App Router**. It follows a server-first rendering philosophy where pages are React Server Components (RSC) by default, and interactivity is delegated to isolated `"use client"` components only where necessary.

There is no client-side state management library (no Redux, Zustand, or Jotai). State is managed via:
- **Server Components** for initial data fetching
- **React's `useState` / `useRef`** for local UI state in client components
- **React's `useActionState`** (React 19) for form handling with Server Actions
- **`revalidatePath()`** from Next.js for cache invalidation after mutations

---

## Rendering Strategy

### Server Components (Default)

All page files (`page.tsx`) and layout files (`layout.tsx`) are **Server Components** unless explicitly marked otherwise. They:
- Fetch data directly from the database via Prisma (through Server Actions or direct calls)
- Render HTML on the server with zero client-side JavaScript overhead
- Pass serialized data as props to client components

**Example — Dashboard Page (Server Component):**
```tsx
// app/(dashboard)/dashboard/page.tsx
export default async function DashboardPage() {
  const session = await auth();
  const workspaces = await getWorkspaces();
  const recentDocuments = await getRecentDocuments();
  const upcomingTasks = await getUpcomingTasks();
  // Renders everything server-side, passes data to child components
}
```

### Client Components (Opt-in)

Client components are marked with `"use client"` at the top of the file. They handle:
- Interactive UI (drag-and-drop Kanban, rich text editor, dialogs)
- Browser APIs (event listeners, `window` access)
- React hooks (`useState`, `useEffect`, `useCallback`, `useRef`)

**Naming Convention:** Client-specific page wrappers use the `-client.tsx` suffix:
- `tasks-page-client.tsx`
- `calendar-page-client.tsx`

**Pattern — Server fetches, Client renders interactively:**
```tsx
// Server page fetches data
export default async function TasksPage({ params }) {
  const tasks = await getTasks(workspaceId);
  const members = workspace.members;
  return <TasksPageClient tasks={tasks} members={members} />;
}

// Client component handles UI interactions
"use client";
export function TasksPageClient({ tasks, members }) {
  const [view, setView] = useState<"kanban" | "list">("kanban");
  // ... interactive UI logic
}
```

---

## Component Architecture

### Component Categories

```
components/
├── ui/            → Reusable primitive UI components (shadcn/ui)
├── landing/       → Landing page sections (marketing)
├── dashboard/     → Dashboard layout components (sidebar, header)
├── tasks/         → Task feature components
├── documents/     → Document feature components
├── calendar/      → Calendar feature components
└── editor/        → Rich text editor components (Tiptap)
```

### UI Component System (shadcn/ui)

The base UI layer uses **shadcn/ui** — a collection of copy-paste accessible components built on top of **Radix UI** primitives. These are NOT installed as a package dependency; they are source files committed directly into `components/ui/`.

**Available UI Components:**
| Component | File | Based On |
|-----------|------|----------|
| Avatar | `avatar.tsx` | `@radix-ui/react-avatar` |
| Badge | `badge.tsx` | Custom (CVA variants) |
| Button | `button.tsx` | `@radix-ui/react-slot` + CVA |
| Calendar | `calendar.tsx` | Custom |
| Card | `card.tsx` | Custom |
| Dialog | `dialog.tsx` | `@radix-ui/react-dialog` |
| Dropdown Menu | `dropdown-menu.tsx` | `@radix-ui/react-dropdown-menu` |
| Form Message | `form-message.tsx` | Custom |
| Input | `input.tsx` | Custom |
| Label | `label.tsx` | `@radix-ui/react-label` |
| Popover | `popover.tsx` | `@radix-ui/react-popover` |
| Select | `select.tsx` | `@radix-ui/react-select` |
| Separator | `separator.tsx` | `@radix-ui/react-separator` |
| Tabs | `tabs.tsx` | `@radix-ui/react-tabs` |
| Textarea | `textarea.tsx` | Custom |

**Styling Pattern — Class Variance Authority (CVA):**
```tsx
// Example: Button component with variants
const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium...",
  {
    variants: {
      variant: { default: "...", destructive: "...", outline: "..." },
      size: { default: "h-10 px-4", sm: "h-9 px-3", lg: "h-11 px-8" },
    },
  }
);
```

### Utility Function — `cn()`

All component className merging uses the `cn()` utility from `lib/utils.ts`:
```tsx
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```
This safely merges Tailwind classes, resolving conflicts (e.g., `px-4` vs `px-2` keeps only the last one).

---

## Styling System

### Tailwind CSS 4

Orbit uses **Tailwind CSS 4** with the new CSS-first configuration approach. There is **no `tailwind.config.ts` file**. All theme customization happens directly in `app/globals.css` using the `@theme inline` directive.

**PostCSS Configuration:**
```js
// postcss.config.mjs
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
```

### Theming (Light/Dark Mode Ready)

CSS custom properties define the color system using HSL values. Both light and dark themes are declared:

```css
:root {
  --background: 0 0% 100%;
  --foreground: 240 10% 3.9%;
  --primary: 240 5.9% 10%;
  --muted: 240 4.8% 95.9%;
  --destructive: 0 84.2% 60.2%;
  --border: 240 5.9% 90%;
  --radius: 0.5rem;
  /* ... more tokens */
}

.dark {
  --background: 240 10% 3.9%;
  --foreground: 0 0% 98%;
  /* ... dark overrides */
}
```

These are mapped to Tailwind utilities via `@theme inline`:
```css
@theme inline {
  --color-background: hsl(var(--background));
  --color-primary: hsl(var(--primary));
  --radius-lg: var(--radius);
  --font-sans: var(--font-geist-sans);
  /* ... */
}
```

### Typography

The app uses **Geist** (sans-serif) and **Geist Mono** (monospace) fonts, loaded via `next/font/google` for optimal performance:
```tsx
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
```

### Custom Animations

A staggered `fade-in-up` animation is defined for landing page elements:
```css
@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in-up { animation: fade-in-up 0.6s ease-out forwards; }
.animate-fade-in-up:nth-child(2) { animation-delay: 0.1s; }
/* ... staggered delays for child elements */
```

---

## Rich Text Editor (Tiptap)

The document editor is built with **Tiptap** — a headless, extensible rich text editor framework built on ProseMirror.

### Extensions Used

| Extension | Purpose |
|-----------|---------|
| `StarterKit` | Base formatting (bold, italic, headings, lists, blockquotes, etc.) |
| `Placeholder` | Shows "Start writing..." when editor is empty |
| `TaskList` + `TaskItem` | Interactive checkbox task lists within documents |
| `CodeBlock` | Syntax-highlighted code blocks |

### Auto-Save Mechanism

The editor implements **debounced auto-save** with a 1.5-second delay:

```
User types → "Unsaved" status shown
           → 1.5s of inactivity
           → "Saving..." status
           → Server Action called (updateDocument)
           → "Saved" status
```

- Content is serialized as **Tiptap JSON** (stored as text in the database)
- Title changes also auto-save with the same debounce pattern
- Pending saves are flushed on component unmount (navigation) and `beforeunload` (browser close)

### Editor Architecture

```
TiptapEditor (client component)
├── Title Input (auto-saves)
├── Toolbar (formatting buttons)
└── EditorContent (Tiptap/ProseMirror canvas)
```

---

## Routing Structure (App Router)

### Route Groups

Next.js route groups (parenthesized folders) organize pages by concern without affecting the URL:

| Route Group | Purpose | URL Prefix |
|-------------|---------|------------|
| `(auth)` | Login & Signup pages | `/login`, `/signup` |
| `(dashboard)` | All authenticated pages | `/dashboard`, `/workspaces/*` |

### Page Hierarchy

```
app/
├── page.tsx                          → / (Landing page - public)
├── (auth)/
│   ├── layout.tsx                   → Centered card layout
│   ├── login/page.tsx               → /login
│   └── signup/page.tsx              → /signup
├── (dashboard)/
│   ├── layout.tsx                   → Sidebar + Header layout (protected)
│   ├── dashboard/page.tsx           → /dashboard
│   └── workspaces/
│       ├── page.tsx                 → /workspaces (list all)
│       └── [workspaceId]/
│           ├── page.tsx             → /workspaces/:id (overview)
│           ├── layout.tsx           → Workspace-specific layout
│           ├── tasks/page.tsx       → /workspaces/:id/tasks
│           ├── documents/page.tsx   → /workspaces/:id/documents
│           ├── documents/[documentId]/page.tsx → /workspaces/:id/documents/:docId
│           └── calendar/page.tsx    → /workspaces/:id/calendar
└── api/
    └── auth/[...nextauth]/route.ts  → /api/auth/* (Auth.js handler)
```

### Layout Nesting

```
RootLayout (app/layout.tsx)
├── Landing Page (no nested layout)
├── AuthLayout (centered card)
│   ├── Login
│   └── Signup
└── DashboardLayout (sidebar + header + auth guard)
    ├── Dashboard
    ├── Workspaces List
    └── WorkspaceLayout (workspace-specific context)
        ├── Workspace Overview
        ├── Tasks
        ├── Documents
        │   └── Document Editor
        └── Calendar
```

---

## Form Handling Pattern

Orbit uses **React 19's `useActionState`** hook (formerly `useFormState`) for form submissions that call Server Actions:

```tsx
"use client";
import { useActionState } from "react";
import { login, type AuthState } from "@/lib/actions/auth";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState<AuthState, FormData>(
    login,
    {}
  );

  return (
    <form action={formAction}>
      <FormMessage message={state.error} type="error" />
      <Input name="email" type="email" />
      <Input name="password" type="password" />
      <Button disabled={isPending}>
        {isPending ? "Signing in..." : "Sign In"}
      </Button>
    </form>
  );
}
```

**Key Pattern:**
1. Server Action receives `(prevState, formData)` and returns a state object
2. `useActionState` provides the latest state, a bound form action, and a pending flag
3. No manual `fetch()` calls, no `useState` for loading — it's all built-in

---

## Icons

All icons come from **Lucide React** (`lucide-react`), a modern icon library with consistent, clean SVG icons. Usage:
```tsx
import { LayoutDashboard, FolderOpen, Plus, FileText } from "lucide-react";
<FolderOpen className="h-4 w-4" />
```

---

## Key Frontend Dependencies

| Package | Purpose |
|---------|---------|
| `react` / `react-dom` | UI library (v19) |
| `next` | Framework with SSR, routing, Server Actions |
| `@radix-ui/react-*` | Accessible headless UI primitives |
| `@tiptap/react` + extensions | Rich text editor |
| `class-variance-authority` | Component variant styling (CVA) |
| `clsx` | Conditional className strings |
| `tailwind-merge` | Tailwind class conflict resolution |
| `lucide-react` | Icon library |
| `date-fns` | Date formatting and manipulation |

---

*Next: [[02-backend-and-data-flow]] — How data flows through Server Actions*
