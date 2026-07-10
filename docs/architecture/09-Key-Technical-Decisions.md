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
