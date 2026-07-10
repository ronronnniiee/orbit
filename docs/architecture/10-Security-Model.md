# Security Model

## Defense in Depth

Orbit uses multiple layers of security. If one layer fails, the next catches it.

```
Layer 1: Edge Middleware (route-level protection)
   |
   v
Layer 2: Server Action Authentication (session verification)
   |
   v
Layer 3: Workspace Access Control (membership check)
   |
   v
Layer 4: Password Security (bcrypt hashing)
   |
   v
Layer 5: CSRF Protection (framework-level tokens)
   |
   v
Layer 6: Input Validation (format and constraint checks)
```

## Layer 1: Edge Middleware

**What it does:** Intercepts every non-static request and checks for a valid JWT session.

**How it works:**
```typescript
// middleware.ts
// Runs at the CDN edge before requests reach the server

export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\..*).*)"],
};
```

**Rules:**
- Public paths (`/`, `/login`, `/signup`): Always allowed
- Everything else: Requires valid JWT in cookie
- If no valid JWT: Redirect to `/login`

**What it catches:** Unauthenticated users trying to access protected pages directly via URL.

## Layer 2: Server Action Authentication

**What it does:** Every server action verifies the session independently.

```typescript
const session = await auth();
if (!session?.user?.id) {
  return { error: "Unauthorized" };
}
```

**Why this matters:** Server Actions can theoretically be called directly (via POST request). Even if middleware is somehow bypassed, actions refuse to execute without a valid session.

**What it catches:** Direct API calls without authentication, expired sessions.

## Layer 3: Workspace Access Control

**What it does:** Verifies the user is a member of the specific workspace they are trying to access.

```typescript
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
```

**What it catches:** Authenticated users trying to access workspaces they do not belong to (e.g., changing a workspace ID in the URL or in a request).

**Efficiency:** The compound unique index on `[workspaceId, userId]` makes this lookup O(1).

## Layer 4: Password Security

**Hashing:**
```typescript
// On signup
const hashedPassword = await bcrypt.hash(password, 10);
// Stored in database (original password is never saved)
```

**Comparison:**
```typescript
// On login
const isValid = await bcrypt.compare(inputPassword, storedHash);
// Timing-safe comparison (no early exit on first wrong byte)
```

**Properties:**
- 10 salt rounds (each hash takes ~100ms -- slow enough to deter brute force)
- Each password gets a unique salt (identical passwords produce different hashes)
- One-way: cannot reverse a hash back to the original password
- Timing-safe: comparison time does not reveal how many characters matched

## Layer 5: CSRF Protection

**How it works:** Next.js Server Actions automatically include CSRF tokens. When a Client Component calls a Server Action, the framework includes a token that proves the request originated from the legitimate application.

**What it prevents:** Cross-site request forgery -- where a malicious website tricks the user's browser into making requests to Orbit while the user is logged in.

**No additional configuration needed.** This is built into the Server Actions mechanism.

## Layer 6: Input Validation

### Email Validation
```typescript
// In signUp() action
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) {
  return { error: "Invalid email format" };
}
```

### Required Fields
```typescript
if (!title || !workspaceId) {
  return { error: "Title and workspace are required" };
}
```

### Database Constraints (Final Safety Net)
- Unique email constraint prevents duplicate accounts
- Foreign key constraints prevent orphaned records
- Non-nullable fields prevent empty required data

## What Is NOT Protected (v0.1 Limitations)

| Gap | Risk | Planned Fix |
|---|---|---|
| No rate limiting | Brute force login attempts | Add rate limiter in v0.2 |
| No role enforcement | VIEWER can edit (only membership checked) | Enforce roles in v0.2 |
| No session revocation | Cannot force-logout a user | Add session blacklist or switch to DB sessions |
| No audit logging | Cannot track who did what | Add audit trail in v0.3 |
| No input sanitization | Potential XSS in document content | Tiptap sanitizes by default; add CSP headers |

## Security Headers

Currently handled by Vercel defaults:
- `X-Frame-Options: DENY` (prevents clickjacking)
- `X-Content-Type-Options: nosniff` (prevents MIME sniffing)
- `Strict-Transport-Security` (forces HTTPS)

---

Back to [[00-Index]]
