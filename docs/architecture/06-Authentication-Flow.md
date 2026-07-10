# Authentication Flow

## Overview

Orbit uses **Auth.js v5** (formerly NextAuth) with a **Credentials provider** (email + password) and **JWT-based sessions** stored in encrypted cookies.

## End-to-End Flows

### 1. Signup

```
User fills signup form (name, email, password)
        |
        v
Form submits to signUp() Server Action
        |
        ├── Validates email format (regex check)
        ├── Checks if email already exists in database
        ├── Hashes password with bcrypt (10 salt rounds)
        ├── Creates User record in PostgreSQL
        |
        v
Redirects to /login with success message
```

### 2. Login

```
User fills login form (email, password)
        |
        v
Form submits to login() Server Action
        |
        ├── Calls signIn("credentials", { email, password })
        |       |
        |       v
        |   Credentials Provider authorize() function:
        |       ├── Finds user by email in database
        |       ├── Compares password with bcrypt.compare()
        |       ├── If valid: returns user object
        |       └── If invalid: throws error
        |
        v
Auth.js JWT callback fires:
        ├── Adds user.id to token
        |
        v
Auth.js creates encrypted JWT cookie
        |
        v
Redirects to /dashboard
```

### 3. Route Access (Every Request)

```
Browser requests any page
        |
        v
Edge Middleware (middleware.ts) intercepts
        |
        ├── Uses authConfig from auth.config.ts
        ├── Reads JWT from cookie
        ├── Calls authorized() callback:
        │       ├── Is user logged in? (!!auth?.user)
        │       ├── Is this a public path? (/, /login, /signup)
        │       ├── If not logged in AND not public: return false (redirect to /login)
        │       └── Otherwise: return true (allow access)
        |
        v
Request continues to the page
```

### 4. Server-Side Session Access

```
Server Component or Server Action needs user info
        |
        v
Calls auth() from auth.ts
        |
        ├── Decrypts JWT from cookie
        ├── Returns session object:
        │     {
        │       user: {
        │         id: "cuid...",
        │         email: "user@example.com",
        │         name: "User Name"
        │       }
        │     }
        |
        v
Uses session.user.id for database queries
```

## The Split Auth Config Pattern

This is one of the most important architectural decisions in Orbit.

### The Problem

Vercel Edge Functions (where middleware runs) have strict constraints:
- **1MB size limit** on the bundled code
- **Cannot use Node.js-specific APIs** (fs, crypto, native bindings)
- **Cannot import heavy libraries** (Prisma Client is ~2MB, bcrypt uses native code)

But middleware needs to check if users are authenticated on every request.

### The Solution: Two Files

**File 1: `auth.config.ts`** (Edge-compatible, lightweight)

```typescript
import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [],  // Empty! No credentials logic here
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      // Only checks: is user logged in? is route public?
      const isLoggedIn = !!auth?.user;
      const publicPaths = ["/", "/login", "/signup"];
      const isPublicPath = publicPaths.includes(nextUrl.pathname);
      if (!isLoggedIn && !isPublicPath) return false;
      return true;
    },
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.id = token.id as string;
      return session;
    },
  },
};
```

This file imports **nothing heavy**. No Prisma, no bcrypt, no database access.

**File 2: `auth.ts`** (Full server-side, Node.js only)

```typescript
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "./auth.config";

export const { auth, signIn, signOut, handlers } = NextAuth({
  ...authConfig,  // Spreads the lightweight config
  providers: [
    Credentials({
      async authorize(credentials) {
        // Full login logic: database lookup + password comparison
        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });
        if (!user) return null;
        const valid = await bcrypt.compare(credentials.password, user.password);
        if (!valid) return null;
        return user;
      },
    }),
  ],
});
```

This file runs only in Node.js serverless functions (Server Actions, Server Components).

**File 3: `middleware.ts`** (Imports only auth.config.ts)

```typescript
import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\..*).*)"],
};
```

### Why This Works

| Context | File Used | Can Access DB? | Bundle Size |
|---|---|---|---|
| Edge Middleware | auth.config.ts | No | Small (~50KB) |
| Server Actions | auth.ts | Yes | Large (includes Prisma) |
| Server Components | auth.ts | Yes | Large (includes Prisma) |

The middleware only needs to verify the JWT signature (which Auth.js handles internally). It does not need to look up users or compare passwords.

## JWT Token Contents

```typescript
{
  id: string;      // User database ID (added in jwt callback)
  email: string;   // User email
  name: string;    // User display name
  iat: number;     // Issued at (Unix timestamp)
  exp: number;     // Expires at (Unix timestamp)
  jti: string;     // JWT ID (unique token identifier)
}
```

The token is encrypted with `AUTH_SECRET` before being stored in the cookie. It cannot be read or tampered with by the client.

## Middleware Matcher

The middleware runs on all routes EXCEPT:
- `_next/static/*` -- Static assets (JS, CSS)
- `_next/image/*` -- Optimized images
- `favicon.ico` -- Browser icon
- `api/auth/*` -- Auth.js internal routes
- Any path with a file extension (`*.png`, `*.svg`, etc.)

---

Back to [[00-Index]]
