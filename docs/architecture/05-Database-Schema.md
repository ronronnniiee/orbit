# Database Schema

## Entity Relationship Overview

```
User
 ├── creates Workspaces (one-to-many via createdById)
 ├── is member of Workspaces via WorkspaceMember (many-to-many join table)
 ├── creates Documents (one-to-many via createdById)
 ├── creates Tasks (one-to-many via createdById)
 └── is assigned Tasks (one-to-many via assigneeId)

Workspace
 ├── has Members via WorkspaceMember (one-to-many)
 ├── contains Documents (one-to-many)
 └── contains Tasks (one-to-many)

WorkspaceMember
 └── joins User and Workspace (many-to-many bridge with role)
```

## Models

### User

Represents a registered user account.

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | String | Primary key, cuid() | Unique identifier |
| email | String | Unique | Login email address |
| name | String | Required | Display name |
| password | String | Required | bcrypt-hashed password |
| createdAt | DateTime | Auto-set | Account creation timestamp |

**Relations:**
- Has many Workspaces (as creator)
- Has many WorkspaceMemberships
- Has many Documents (as creator)
- Has many Tasks (as creator)
- Has many Tasks (as assignee)

### Workspace

A container for documents and tasks. Can be Personal, Group, or Organization type.

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | String | Primary key, cuid() | Unique identifier |
| name | String | Required | Workspace display name |
| type | WorkspaceType | Required | PERSONAL, GROUP, or ORGANIZATION |
| createdAt | DateTime | Auto-set | Creation timestamp |
| createdById | String | FK to User | Who created this workspace |

**Relations:**
- Belongs to one User (creator)
- Has many WorkspaceMembers
- Has many Documents
- Has many Tasks

**Enums:**
```
WorkspaceType: PERSONAL | GROUP | ORGANIZATION
```

### WorkspaceMember

Join table connecting Users to Workspaces with a role. This enables many-to-many access control.

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | String | Primary key, cuid() | Unique identifier |
| workspaceId | String | FK to Workspace | Which workspace |
| userId | String | FK to User | Which user |
| role | MemberRole | Required | Permission level |

**Compound unique constraint:** `[workspaceId, userId]`
- A user can only have ONE membership per workspace
- Prevents duplicate memberships

**Enums:**
```
MemberRole: ADMIN | MEMBER | VIEWER
```

**Business rules:**
- When a workspace is created, the creator is automatically added as ADMIN
- Currently, roles are tracked but not enforced beyond membership (v0.1 limitation)

### Document

A rich text document within a workspace.

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | String | Primary key, cuid() | Unique identifier |
| workspaceId | String | FK to Workspace | Parent workspace |
| title | String | Required | Document title |
| content | String? | Nullable | JSON content from Tiptap editor |
| createdById | String | FK to User | Document author |
| updatedAt | DateTime | Auto-updated | Last modification time |
| createdAt | DateTime | Auto-set | Creation timestamp |

**Relations:**
- Belongs to one Workspace
- Belongs to one User (creator)

**Notes:**
- `content` stores Tiptap/ProseMirror JSON (not HTML)
- `content` is nullable (new documents start empty)
- `updatedAt` is auto-updated by Prisma on every save

### Task

A task/to-do item within a workspace, displayable in Kanban or list view.

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | String | Primary key, cuid() | Unique identifier |
| workspaceId | String | FK to Workspace | Parent workspace |
| title | String | Required | Task title |
| description | String? | Nullable | Task details |
| status | TaskStatus | Default: TODO | Current status |
| priority | TaskPriority | Default: MEDIUM | Priority level |
| dueDate | DateTime? | Nullable | Due date (shown in calendar) |
| assigneeId | String? | FK to User, nullable | Assigned user |
| createdById | String | FK to User | Task creator |
| createdAt | DateTime | Auto-set | Creation timestamp |

**Relations:**
- Belongs to one Workspace
- Belongs to one User (creator)
- Optionally belongs to one User (assignee)

**Enums:**
```
TaskStatus: TODO | IN_PROGRESS | DONE
TaskPriority: LOW | MEDIUM | HIGH
```

## How Models Connect (Visual)

```
┌──────────┐       ┌─────────────────┐       ┌───────────┐
│   User   │──────▶│ WorkspaceMember  │◀──────│ Workspace │
│          │ 1   * │  (role: ADMIN/   │ *   1 │           │
│          │       │   MEMBER/VIEWER) │       │           │
└──────────┘       └─────────────────┘       └───────────┘
     │                                             │
     │ creates                            contains │
     ▼                                             ▼
┌──────────┐                              ┌───────────┐
│ Document │                              │   Task    │
└──────────┘                              └───────────┘
```

---

Back to [[00-Index]]
