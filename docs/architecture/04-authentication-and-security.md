# Authentication & Security

> **Back to:** [[00-index]]

---

## Overview

Orbit uses **Auth.js v5** (the latest version of NextAuth.js) for authentication. It implements a **credentials-based login** (email + password) with **JWT session strategy**. There are no OAuth providers (Google, GitHub, etc.) configured — authentication is entirely self-managed.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          CLIENT (Browser)                             │
│                                                                       │
│  Login Form → formAction → Server Action (login)                     │
│                                                                       │
│  Session Cookie: authjs.session-token (HTTP-only, encrypted JWT)     │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         MIDDLEWARE (Edge)                              │
│                                                                        │
│  middleware.ts → NextAuth(authConfig).auth                            │
│  Runs on every route matching the matcher pattern                     │
│  Checks: Is user logged in? Is route public?                         │
│  Result: Allow access OR redirect to /login                          │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      SERVER ACTIONS / PAGES                            │
│                                                                        │
│  const session = await auth();                                        │
│  session.user.id → used for database queries                         │
└──────────────────────────────────────────────────────────────────────┘
```

---

## File Structure

| File | Purpose |
|------|---------|
| `auth.config.ts` | Shared auth configuration (JWT strategy, callbacks, route authorization) |
| `auth.ts` | Full NextAuth setup with credentials provider and Prisma user lookup |
| `middleware.ts` | Edge middleware that protects routes using auth config |
| `app/api/auth/[...nextauth]/route.ts` | Auth.js API route handler (session, CSRF) |
| `lib/actions/auth.ts` | Server Actions for signup and login |
| `types/next-auth.d.ts` | TypeScript module augmentation for session types |

---

## Configuration Deep Dive

### `auth.config.ts` — Shared Configuration

This file is separated from `auth.ts` so it can be imported by the Edge middleware (which cannot use Node.js-specific modules like `bcryptjs` or Prisma).

```tsx
import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  session: {
    strategy: "jwt",     // No database sessions — pure JWT
  },
  pages: {
    signIn: "/login",    // Custom login page (not default /api/auth/signin)
  },
  providers: [],         // Empty here — added in auth.ts
  callbacks: {
    // Route-level authorization (runs in middleware)
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const publicPaths = ["/", "/login", "/signup"];
      const isPublicPath = publicPaths.includes(nextUrl.pathname);

      if (!isLoggedIn && !isPublicPath) {
        return false;    // → Redirects to /login
      }
      return true;       // → Allows access
    },

    // Embed user ID into the JWT token
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },

    // Expose user ID from token to the session object
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
};
```

### `auth.ts` — Full Auth Setup

```tsx
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "./auth.config";

export const { auth, signIn, signOut, handlers } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // 1. Validate input exists
        if (!credentials?.email || !credentials?.password) return null;

        // 2. Look up user by email
        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });
        if (!user) return null;

        // 3. Compare passwords with bcrypt
        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );
        if (!isValid) return null;

        // 4. Return user object (stored in JWT)
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
});
```

**Exported Functions:**
| Export | Usage |
|--------|-------|
| `auth` | Get current session in Server Components/Actions |
| `signIn` | Programmatically sign in (used in login action) |
| `signOut` | Programmatically sign out |
| `handlers` | `{ GET, POST }` for the API route |

---

## Middleware (Route Protection)

```tsx
// middleware.ts
import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\..*).*)"],
};
```

### What It Does

1. Runs on **every request** that matches the pattern
2. Calls the `authorized` callback from `authConfig`
3. If the user is not logged in and the route is not public → **redirects to `/login`**
4. If the user is logged in or the route is public → **allows through**

### Matcher Pattern Explained

```regex
/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\..*).*)
```

This regex **excludes** from middleware processing:
- `_next/static` — Static assets (JS, CSS chunks)
- `_next/image` — Optimized images
- `favicon.ico` — Favicon
- `api/auth` — Auth.js API endpoints (must be publicly accessible)
- `.*\\..*` — Any file with an extension (images, fonts, etc.)

Everything else goes through the auth check.

### Public vs Protected Routes

| Route | Access |
|-------|--------|
| `/` | Public (landing page) |
| `/login` | Public |
| `/signup` | Public |
| `/dashboard` | Protected |
| `/workspaces/*` | Protected |
| `/api/auth/*` | Public (Auth.js internal) |

---

## Session Strategy: JWT

Orbit uses **JWT (JSON Web Token)** sessions instead of database sessions.

### How It Works

```
1. User logs in successfully
2. Auth.js creates a JWT containing { id, email, name, exp, iat }
3. JWT is encrypted and stored in an HTTP-only cookie
4. On each request, middleware decrypts the cookie to verify identity
5. Server Actions call auth() to read the session from the cookie
```

### Why JWT (Not Database Sessions)?

| JWT Sessions | Database Sessions |
|--------------|-------------------|
| No DB query on every request | Requires DB lookup per request |
| Stateless — scales easily | Stateful — requires Session table |
| Instant session validation | Adds latency per request |
| Cannot invalidate individual sessions | Can revoke sessions immediately |

**Trade-off:** JWT sessions cannot be individually revoked. If a user's session needs to be invalidated (e.g., password change, account ban), you'd need to implement token rotation or a blocklist.

### Session Cookie

| Property | Value |
|----------|-------|
| **Name** | `authjs.session-token` |
| **HttpOnly** | Yes (not accessible via JavaScript) |
| **Secure** | Yes (HTTPS only in production) |
| **SameSite** | Lax |
| **Content** | Encrypted JWT |

---

## Password Security

### Hashing

Passwords are hashed using **bcryptjs** with a cost factor of 10:

```tsx
// During signup
const hashedPassword = await bcrypt.hash(password, 10);

// During login verification
const isValid = await bcrypt.compare(plainPassword, user.password);
```

### Validation Rules

| Rule | Implementation |
|------|----------------|
| Minimum length | 6 characters |
| Confirmation match | `password === confirmPassword` |
| Email format | Regex: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` |
| Duplicate check | `prisma.user.findUnique({ where: { email } })` |

---

## TypeScript Session Augmentation

Auth.js's default `Session` type doesn't include `user.id`. Orbit extends it:

```tsx
// types/next-auth.d.ts
import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;       // Added: user ID from JWT token
    } & DefaultSession["user"];
  }
}
```

This allows `session.user.id` to be used throughout the app with full type safety.

---

## Authentication Flow Diagrams

### Sign Up Flow

```
1. User fills signup form (name, email, password, confirmPassword)
2. Form submits via useActionState → signUp Server Action
3. Server validates all fields
4. Checks for existing email in database
5. Hashes password with bcrypt (cost 10)
6. Creates User record in PostgreSQL
7. Returns { success: "Account created..." }
8. User manually navigates to login page
```

### Login Flow

```
1. User fills login form (email, password)
2. Form submits via useActionState → login Server Action
3. Server Action calls signIn("credentials", { email, password })
4. Auth.js invokes the authorize() callback
5. Looks up user by email in database
6. Compares password with bcrypt
7. If valid → creates JWT, sets session cookie
8. Server Action calls redirect("/dashboard")
9. User lands on dashboard (authenticated)
```

### Request Authentication Flow

```
1. Browser sends request with session cookie
2. Middleware decrypts JWT from cookie
3. Calls authorized() callback
4. If authorized → request proceeds to page/action
5. Page/Action calls auth() to get session.user.id
6. Uses user ID for database queries (scoped access)
```

---

## Authorization Model

### Current Implementation

Authorization is **workspace membership-based**. Every server action that accesses workspace data verifies:

```tsx
const membership = await prisma.workspaceMember.findUnique({
  where: {
    workspaceId_userId: { workspaceId, userId },
  },
});
if (!membership) {
  return { error: "You do not have access." };
}
```

### What's NOT Implemented Yet

- **Role-based permissions:** The `role` field (ADMIN, OFFICER, MEMBER) exists in the schema but is not enforced. Any member can create, edit, or delete any content.
- **Resource-level permissions:** No per-document or per-task ownership enforcement.
- **Workspace invitation system:** No way to invite users to workspaces through the UI.
- **Session revocation:** No mechanism to invalidate existing JWT sessions.

---

## Security Headers & Best Practices

| Practice | Status |
|----------|--------|
| Passwords hashed with bcrypt | Implemented |
| HTTP-only session cookies | Implemented (Auth.js default) |
| CSRF protection | Implemented (Auth.js default) |
| Server-side validation | Implemented |
| SQL injection prevention | Handled by Prisma (parameterized queries) |
| Route protection via middleware | Implemented |
| Rate limiting | Not implemented |
| Input sanitization (XSS) | Partial (React escapes by default) |
| HTTPS enforcement | Handled by deployment platform (Vercel) |

---

## Environment Variables for Auth

| Variable | Purpose | Example |
|----------|---------|---------|
| `AUTH_SECRET` | Encrypts JWT tokens and cookies | `openssl rand -base64 32` |
| `AUTH_TRUST_HOST` | Trust the Host header (needed for Vercel) | `true` |

---

*Next: [[05-project-structure]] — File organization and naming conventions*
