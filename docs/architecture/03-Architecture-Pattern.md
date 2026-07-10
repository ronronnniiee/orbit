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
