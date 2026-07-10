# Backend & Data Flow Architecture

> **Back to:** [[00-index]]

---

## Overview

Orbit's backend is **embedded within the Next.js application**. There is no separate backend service, no REST API endpoints, and no GraphQL layer. All server-side logic is implemented using **Next.js Server Actions** — functions marked with `"use server"` that run exclusively on the server and are called directly from client components or forms.

This is a **full-stack monolith** pattern where the same deployment serves both the frontend UI and the backend business logic.

---

## Why No REST API?

Traditional web apps expose endpoints like `GET /api/tasks` or `POST /api/documents`. Orbit intentionally skips this pattern for several reasons:

| Traditional REST | Orbit's Server Actions |
|-----------------|----------------------|
| Requires route files, request/response handling | Just export an async function |
| Client must serialize data, handle HTTP methods | Call functions directly with typed arguments |
| Need API client (fetch/axios) on frontend | Direct import and call |
| Manual error handling for HTTP status codes | Return typed error/success objects |
| Separate API documentation needed | TypeScript types serve as the contract |

**Trade-off:** Server Actions cannot be called by external services or mobile apps. This architecture assumes a web-only product. If Orbit ever needs a mobile app or third-party integrations, a REST/GraphQL layer would need to be added.

---

## Server Actions Architecture

### Location

All server actions live in `lib/actions/`:

```
lib/actions/
├── auth.ts        → Sign up, Login
├── dashboard.ts   → getRecentDocuments, getUpcomingTasks
├── documents.ts   → CRUD for documents
├── tasks.ts       → CRUD for tasks
└── workspace.ts   → CRUD for workspaces, membership verification
```

### The `"use server"` Directive

Every server action file starts with this directive:
```tsx
"use server";
```

This tells Next.js that all exported functions in this file:
- Execute exclusively on the server (never bundled into client JavaScript)
- Can access server-only resources (database, secrets, file system)
- Are automatically exposed as RPC endpoints that the client can invoke

---

## Common Server Action Pattern

Every server action follows a consistent pattern:

```tsx
"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function someAction(input: SomeInput) {
  // 1. AUTHENTICATE — Get current user session
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "You must be logged in." };
  }

  // 2. AUTHORIZE — Verify workspace access
  const hasAccess = await verifyWorkspaceAccess(workspaceId, session.user.id);
  if (!hasAccess) {
    return { error: "You do not have access." };
  }

  // 3. VALIDATE — Check input
  if (!input.title?.trim()) {
    return { error: "Title is required." };
  }

  // 4. EXECUTE — Perform database operation
  const result = await prisma.someModel.create({
    data: { ... },
  });

  // 5. REVALIDATE — Bust the Next.js cache for affected pages
  revalidatePath(`/workspaces/${workspaceId}/...`);

  // 6. RETURN — Send result back to client
  return { success: true, id: result.id };
}
```

---

## Data Flow Diagrams

### Read Flow (Server Component → Database)

```
┌──────────────┐     ┌─────────────────┐     ┌─────────────┐     ┌────────────┐
│   Browser    │────▶│  Server Component │────▶│ Server Action │────▶│  Prisma DB  │
│  (Request)   │     │  (page.tsx)       │     │ (getX func)   │     │  Query      │
└──────────────┘     └─────────────────┘     └─────────────┘     └────────────┘
                              │                                           │
                              │◀──────────── HTML Response ◀──────────────│
                              │         (rendered with data)               │
```

**No client-side fetching.** Data is loaded on the server during the initial render. The client receives fully-rendered HTML.

### Write Flow (Client Component → Server Action → Database)

```
┌──────────────┐     ┌─────────────────┐     ┌─────────────┐     ┌────────────┐
│   Browser    │────▶│  Server Action    │────▶│   Prisma     │────▶│ PostgreSQL  │
│ (form submit │     │  (createTask)     │     │   Client     │     │  Database   │
│  or onClick) │     └─────────────────┘     └─────────────┘     └────────────┘
└──────────────┘              │
       ▲                      │ revalidatePath()
       │                      ▼
       │              ┌─────────────────┐
       │◀─────────────│  Re-rendered     │
                      │  Server Component│
                      └─────────────────┘
```

### Optimistic Update Flow (Kanban Board)

The Kanban board uses **optimistic updates** for instant UI feedback:

```
1. User drags task to new column
2. Client immediately updates local state (optimistic)
3. Server Action called (updateTaskStatus)
4. If server returns error → revert to previous state
5. If success → revalidatePath triggers fresh data on next navigation
```

```tsx
// Optimistic pattern in kanban-board.tsx
const previousTasks = localTasks;
setLocalTasks(prev =>
  prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
);

const result = await updateTaskStatus(taskId, newStatus);
if (result && "error" in result) {
  setLocalTasks(previousTasks); // Revert on failure
}
```

---

## Server Actions Reference

### Authentication (`lib/actions/auth.ts`)

| Function | Input | Output | Description |
|----------|-------|--------|-------------|
| `signUp` | FormData (name, email, password, confirmPassword) | `AuthState` | Creates new user with hashed password |
| `login` | FormData (email, password) | `AuthState` | Validates credentials, creates JWT session, redirects to `/dashboard` |

### Workspaces (`lib/actions/workspace.ts`)

| Function | Input | Output | Description |
|----------|-------|--------|-------------|
| `createWorkspace` | FormData (name, type) | `WorkspaceState` | Creates workspace + auto-adds creator as ADMIN member |
| `getWorkspaces` | — | `Workspace[]` | Returns all workspaces the current user is a member of |
| `getWorkspaceById` | workspaceId | `Workspace \| null` | Returns workspace with members (verifies access) |

### Tasks (`lib/actions/tasks.ts`)

| Function | Input | Output | Description |
|----------|-------|--------|-------------|
| `createTask` | `{ workspaceId, title, description?, priority?, dueDate?, assigneeId? }` | `{ taskId }` or `{ error }` | Creates a new task |
| `updateTask` | taskId, partial task data | `{ success }` or `{ error }` | Updates any task fields |
| `updateTaskStatus` | taskId, status | `{ success }` or `{ error }` | Changes task status (used by Kanban drag) |
| `deleteTask` | taskId | `{ success }` or `{ error }` | Deletes a task |
| `getTasks` | workspaceId | `Task[]` | Returns all tasks in a workspace |

### Documents (`lib/actions/documents.ts`)

| Function | Input | Output | Description |
|----------|-------|--------|-------------|
| `createDocument` | workspaceId, title | `{ documentId }` or `{ error }` | Creates a new document |
| `updateDocument` | documentId, `{ title?, content? }` | `{ success }` or `{ error }` | Updates document title/content |
| `deleteDocument` | documentId | Redirect | Deletes and redirects to documents list |
| `getDocuments` | workspaceId | `Document[]` | Lists all documents in workspace |
| `getDocumentById` | documentId | `Document \| null` | Gets single document with creator info |

### Dashboard (`lib/actions/dashboard.ts`)

| Function | Input | Output | Description |
|----------|-------|--------|-------------|
| `getRecentDocuments` | — | `Document[]` (max 5) | Most recently updated documents across all user workspaces |
| `getUpcomingTasks` | — | `Task[]` (max 10) | Tasks due in the next 7 days that aren't DONE |

---

## Cache Invalidation Strategy

After any write operation, `revalidatePath()` is called to tell Next.js that cached data for specific routes is stale:

```tsx
// After creating a task
revalidatePath(`/workspaces/${data.workspaceId}/tasks`);
revalidatePath(`/workspaces/${data.workspaceId}/calendar`);

// After creating a workspace
revalidatePath("/dashboard");
revalidatePath("/workspaces");
```

This ensures that the next time a user navigates to those pages, they see fresh data from the database rather than a stale cached response.

---

## Error Handling Pattern

Server Actions return typed objects — never throw exceptions to the client:

```tsx
// Success case
return { success: true, taskId: task.id };

// Error case
return { error: "You do not have access to this workspace." };

// Auth failure
return { error: "You must be logged in." };
```

The client checks the return value:
```tsx
const result = await createTask(data);
if (result.error) {
  // Show error to user
} else {
  // Handle success
}
```

---

## The Single API Route

The **only** traditional API route in the project is the Auth.js catch-all handler:

```tsx
// app/api/auth/[...nextauth]/route.ts
import { handlers } from "@/auth";
export const { GET, POST } = handlers;
```

This handles OAuth callbacks, session endpoints, and CSRF token management required by Auth.js internally. It is NOT used for application data.

---

## Access Control Helper

A reusable helper function verifies workspace membership before any operation:

```tsx
async function verifyWorkspaceAccess(workspaceId: string, userId: string) {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: { workspaceId, userId },
    },
  });
  return !!membership;
}
```

This is defined locally in both `tasks.ts` and `documents.ts` (not shared — kept co-located with the actions for clarity).

---

*Next: [[03-database-schema]] — The data model and relationships*
