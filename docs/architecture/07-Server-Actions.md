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
