# Orbit Architecture Documentation

> A comprehensive reference for developers working on or integrating with the Orbit platform.

## Navigation

This documentation is split into focused files for easy Obsidian navigation:

| File | Description |
|---|---|
| [[01-Project-Overview]] | What Orbit is, target users, current version |
| [[02-Tech-Stack]] | Complete technology breakdown with versions |
| [[03-Architecture-Pattern]] | Server Actions, data flow, no REST API |
| [[04-Project-Structure]] | Directory tree, App Router, route groups |
| [[05-Database-Schema]] | All models, relationships, constraints |
| [[06-Authentication-Flow]] | Signup to session, split auth config pattern |
| [[07-Server-Actions]] | All actions, access control, verifyWorkspaceAccess |
| [[08-Component-Architecture]] | Server vs client components, shadcn/ui |
| [[09-Key-Technical-Decisions]] | Why each technology was chosen |
| [[10-Security-Model]] | Route protection, access control, CSRF |
| [[11-Deployment-Architecture]] | Vercel serverless, Supabase pooling |
| [[12-Development-Workflow]] | Local setup, scripts, adding features |
| [[13-Roadmap]] | Current limitations and future plans |

## Quick Facts

- **Framework:** Next.js 16.2.4 (App Router)
- **Language:** TypeScript
- **Database:** PostgreSQL (Supabase) via Prisma 6.19.3
- **Auth:** Auth.js v5 (JWT sessions)
- **API Pattern:** No REST API -- uses Server Actions
- **Deployment:** Vercel (serverless)
- **Current Version:** v0.1 (MVP)
