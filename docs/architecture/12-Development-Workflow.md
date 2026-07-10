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
