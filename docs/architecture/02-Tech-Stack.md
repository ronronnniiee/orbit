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
