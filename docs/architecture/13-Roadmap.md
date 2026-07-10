# Current Limitations & Future Roadmap

## Current Limitations (v0.1 MVP)

### What Is Not Built Yet

| Limitation | Impact | Workaround |
|---|---|---|
| No real-time collaboration | Users cannot edit documents simultaneously | Refresh to see changes from others |
| No file uploads | Documents are text-only | Use external links for images |
| No notifications | No alerts for assignments or changes | Check dashboard manually |
| No workspace invitations | Cannot invite users by email | Members added programmatically |
| Single auth provider | Only email/password login | No Google/GitHub SSO |
| No full-text search | Cannot search across content | Browse manually |
| No role enforcement | VIEWER role can still edit | Only membership is checked |
| No audit log | No history of changes | No way to track edits |
| No offline support | Requires internet connection | Data lost without connection |
| No mobile optimization | Usable but not optimized | Desktop-first experience |
| No data export | Cannot export to PDF/MD | Copy-paste content |
| No version history | Cannot undo document changes | Manual backups only |

### Technical Debt

- No automated tests (unit, integration, or E2E)
- No error boundary components (unhandled errors show blank pages)
- No loading skeletons (pages flash during navigation)
- No pagination (all documents/tasks loaded at once)
- No image optimization in documents
- No rate limiting on auth endpoints

---

## v0.2 -- Collaboration & Invitations

**Theme:** Multi-user workspace collaboration

### Planned Features

- **Invitation System**
  - Invite users by email
  - Accept/reject invitation flow
  - Pending invitation list
  - Invitation expiry

- **Role Enforcement**
  - ADMIN: Full access (edit settings, manage members, delete workspace)
  - MEMBER: Read/write documents and tasks
  - VIEWER: Read-only access to all content

- **Activity Feed**
  - Per-workspace activity timeline
  - "User X created document Y" events
  - "User X moved task Y to Done" events

- **Email Notifications**
  - Workspace invitation emails
  - Task assignment notifications
  - Optional digest emails (daily/weekly)

### Technical Work
- Add invitation model to database schema
- Build notification queue (or use Supabase Edge Functions)
- Add role checks to all server actions
- Build activity logging middleware

---

## v0.3 -- Enhanced Editor & Search

**Theme:** Power user document features

### Planned Features

- **Image Uploads**
  - Drag-and-drop images into documents
  - Supabase Storage for file hosting
  - Image optimization and thumbnails

- **Document Templates**
  - Meeting notes template
  - Project brief template
  - Study guide template
  - Custom user templates

- **Full-Text Search**
  - Search across all documents and tasks
  - Fuzzy matching
  - Filter by workspace, date, author
  - Keyboard shortcut (Cmd+K) to open search

- **Document Version History**
  - View previous versions of a document
  - Restore to any previous version
  - Diff view between versions

- **Comments**
  - Inline comments on document text
  - Comment threads with replies
  - Resolve/unresolve comments

### Technical Work
- Integrate Supabase Storage for files
- Add PostgreSQL full-text search indexes
- Build version tracking model (document snapshots)
- Tiptap comment extension integration

---

## v1.0 -- Real-time & Polish

**Theme:** Production-ready collaborative platform

### Planned Features

- **Real-time Collaborative Editing**
  - Multiple users editing same document simultaneously
  - Cursor presence (see where others are editing)
  - Conflict resolution (CRDT via Yjs or operational transform)
  - Options: Yjs + Supabase Realtime, or Liveblocks

- **Presence Indicators**
  - See who is online in a workspace
  - See who is viewing/editing a specific document
  - Typing indicators

- **In-App Notification Center**
  - Bell icon with unread count
  - Notification drawer/panel
  - Mark as read/unread
  - Notification preferences

- **OAuth Providers**
  - Google login
  - GitHub login
  - Link multiple providers to one account

- **Mobile-Responsive Redesign**
  - Bottom navigation on mobile
  - Touch-friendly interactions
  - Responsive document editor
  - PWA support (installable)

- **Dark Mode**
  - System preference detection
  - Manual toggle
  - Persistent preference

### Technical Work
- Integrate Yjs or Liveblocks for CRDT
- Set up WebSocket infrastructure (or Supabase Realtime channels)
- Add OAuth providers to Auth.js config
- Responsive design pass on all components
- CSS variables for theme switching

---

## v2.0 -- Platform Features

**Theme:** Extensibility and ecosystem

### Planned Features

- **Public API**
  - REST API for external integrations
  - API key management
  - Rate limiting
  - OpenAPI documentation

- **Webhooks**
  - Document created/updated/deleted events
  - Task status change events
  - Member joined/left events
  - Custom webhook endpoints

- **Calendar Sync**
  - Google Calendar two-way sync
  - Outlook/Microsoft 365 sync
  - Import/export .ics files

- **AI Features**
  - Document summarization
  - Auto-extract tasks from meeting notes
  - Smart suggestions (related documents, recommended assignees)
  - Natural language task creation

- **Custom Workspace Templates**
  - Pre-built workspace structures for common use cases
  - "Course Project" template (documents + task board + timeline)
  - "Student Club" template (meeting notes + member directory + events)
  - User-created templates

- **Analytics Dashboard**
  - Task completion trends
  - Team productivity metrics
  - Document activity heatmap
  - Individual contribution tracking

- **Export**
  - Export documents as PDF
  - Export documents as Markdown
  - Export tasks as CSV
  - Workspace data export (GDPR compliance)

### Technical Work
- Build API layer alongside Server Actions
- Implement webhook delivery system with retries
- OAuth connections to Google/Microsoft
- AI integration (OpenAI API or similar)
- PDF generation service
- Analytics data aggregation pipeline

---

## Version Timeline (Estimated)

| Version | Target | Status |
|---|---|---|
| v0.1 (MVP) | Completed | Done |
| v0.2 | TBD | Planning |
| v0.3 | TBD | Future |
| v1.0 | TBD | Future |
| v2.0 | TBD | Future |

---

Back to [[00-Index]]
