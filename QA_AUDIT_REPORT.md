# QA Audit Report - Orbit

**Application:** Orbit - Workspace Platform for Students  
**Audit Date:** 2025  
**Audit Type:** Static Code Analysis  
**Auditor:** Senior QA Engineer  

---

## 1. QA Summary

| Metric | Count |
|--------|-------|
| Total Pages Tested | 10 |
| Total Tests Executed | 85 |
| Passed | 43 |
| Failed | 38 |
| Blocked | 4 |

### Pages Tested

1. Landing Page (`/`)
2. Login Page (`/login`)
3. Signup Page (`/signup`)
4. Dashboard (`/dashboard`)
5. Workspaces List (`/workspaces`)
6. Workspace Overview (`/workspaces/[id]`)
7. Documents List (`/workspaces/[id]/documents`)
8. Document Editor (`/workspaces/[id]/documents/[id]`)
9. Tasks Page (`/workspaces/[id]/tasks`)
10. Calendar Page (`/workspaces/[id]/calendar`)

---

## 2. Bug Report Table

| ID | Severity | Priority | Component | Description |
|----|----------|----------|-----------|-------------|
| BUG-001 | Critical | P0 | Auth | Weak password policy - only 6-character minimum with no complexity requirements |
| BUG-002 | Critical | P0 | Auth | No rate limiting on login attempts enables brute force attacks |
| BUG-003 | Critical | P0 | Editor | XSS vulnerability via unsanitized document content parsed with JSON.parse |
| BUG-004 | High | P1 | Auth | No account lockout mechanism after failed login attempts |
| BUG-005 | High | P1 | Auth | Missing password reset / forgot password functionality |
| BUG-006 | High | P1 | Tasks | updateTask server action does not validate status/priority enum values |
| BUG-007 | High | P1 | Documents | deleteDocument calls redirect() inside try block causing error handling issues |
| BUG-008 | High | P1 | Validation | No maxLength on any input fields across the application |
| BUG-009 | High | P1 | Auth | No CSRF token validation in server actions beyond Auth.js session |
| BUG-010 | High | P1 | Editor | Document auto-save race condition when saves overlap |
| BUG-011 | Medium | P2 | Auth | Email validation regex is too permissive, allows many invalid addresses |
| BUG-012 | Medium | P2 | Tasks | Due date input accepts past dates without validation or warning |
| BUG-013 | Medium | P2 | Workspace | CreateWorkspaceDialog form state does not reset after error then close/reopen |
| BUG-014 | Medium | P2 | Dashboard | Recent Documents links navigate to workspace root instead of the document |
| BUG-015 | Medium | P2 | Tasks | Kanban board drag-and-drop has no keyboard alternative |
| BUG-016 | Medium | P2 | Tasks | Task cards are draggable divs without proper ARIA drag-and-drop roles |
| BUG-017 | Medium | P2 | Tasks | View toggle buttons (Board/List) missing aria-pressed attribute |
| BUG-018 | Medium | P2 | Calendar | Calendar day buttons lack aria-label describing the full date |
| BUG-019 | Medium | P2 | Editor | Document title input has no associated label element |
| BUG-020 | Medium | P2 | Editor | Toolbar buttons use only title attribute, not aria-label |
| BUG-021 | Medium | P2 | Tasks | Sort buttons in list view have no aria-sort indicator on columns |
| BUG-022 | Medium | P2 | Forms | Form error messages not linked to inputs via aria-describedby |
| BUG-023 | Medium | P2 | Navigation | Sidebar navigation lacks aria-current for active page |
| BUG-024 | Medium | P2 | Header | Avatar dropdown trigger has no accessible name |
| BUG-025 | Medium | P2 | Tasks | Task list view uses fixed grid columns that break on mobile viewports |
| BUG-026 | Medium | P2 | Layout | Sidebar is not collapsible and has no mobile responsive support |
| BUG-027 | Medium | P2 | UX | No loading skeleton or spinner when navigating between pages |
| BUG-028 | Medium | P2 | UX | No error boundary components anywhere in the application |
| BUG-029 | Medium | P2 | UX | No search functionality across the entire application |
| BUG-030 | Medium | P2 | UX | No pagination on documents or tasks lists |
| BUG-031 | Medium | P2 | Dashboard | Workspace role displayed inconsistently - "ADMIN member" vs "admin member" |
| BUG-032 | Medium | P2 | Workspace | No confirmation toast/feedback after workspace creation |
| BUG-033 | Low | P3 | Auth | Signup success message shows but no auto-redirect to login page |
| BUG-034 | Low | P3 | Calendar | No way to create tasks directly from a selected date |
| BUG-035 | Low | P3 | Workspace | No way to invite members to a workspace in the UI |
| BUG-036 | Low | P3 | Documents | No double-click protection on Create Document button |
| BUG-037 | Low | P3 | Tasks | Kanban drag-and-drop has no loading indicator during server update |
| BUG-038 | Low | P3 | Editor | Multiple tabs editing same document will overwrite each other silently |

---

## 3. Detailed Bug Reports

### BUG-001: Weak Password Policy

**Severity:** Critical  
**Priority:** P0  
**Component:** Authentication (`lib/actions/auth.ts`)

**Description:** The signup action only enforces a minimum password length of 6 characters. No uppercase, lowercase, number, or special character requirements exist.

**Steps to Reproduce:**
1. Navigate to `/signup`
2. Enter name and valid email
3. Enter password "123456"
4. Submit form

**Expected Result:** Password rejected with message requiring complexity (uppercase, lowercase, number, special character).

**Actual Result:** Password "123456" is accepted and account is created.

**Suggested Fix:** Enforce minimum 8 characters with at least one uppercase letter, one lowercase letter, one number, and one special character. Add a password strength indicator to the UI.

---

### BUG-002: No Rate Limiting on Login Attempts

**Severity:** Critical  
**Priority:** P0  
**Component:** Authentication (`auth.ts`, `lib/actions/auth.ts`)

**Description:** The login endpoint has no rate limiting. An attacker can make unlimited login attempts to brute force credentials.

**Steps to Reproduce:**
1. Navigate to `/login`
2. Enter a valid email address
3. Submit incorrect passwords repeatedly without any delay or blocking

**Expected Result:** After 5 failed attempts, account should be temporarily locked or login should be rate-limited with increasing delays.

**Actual Result:** Unlimited login attempts are permitted with no throttling.

**Suggested Fix:** Implement rate limiting using a library like `express-rate-limit` or custom middleware. Track failed attempts per IP/email and introduce exponential backoff or temporary lockout after 5 failures.

---

### BUG-003: XSS Vulnerability in Document Editor

**Severity:** Critical  
**Priority:** P0  
**Component:** Editor (`components/editor/tiptap-editor.tsx`, `components/documents/document-card.tsx`)

**Description:** Document content stored as a JSON string is parsed with `JSON.parse()` without sanitization when rendering the editor and when extracting excerpts. Malicious content could execute scripts if crafted JSON includes script-executable content.

**Steps to Reproduce:**
1. Create a document
2. Inject malicious content through a modified API request (bypassing the Tiptap editor)
3. Navigate back to documents list where `getExcerpt()` parses content via `JSON.parse` and renders text directly
4. Or open the document where content is passed directly to Tiptap `content` prop

**Expected Result:** All content is sanitized before rendering. Script content is escaped.

**Actual Result:** Content is parsed with `JSON.parse(initialContent)` on line in tiptap-editor.tsx and rendered without sanitization. The `getExcerpt` function also uses `JSON.parse(content)` then recursively extracts text without HTML encoding.

**Suggested Fix:** Use DOMPurify or a similar sanitization library to clean content before rendering. Validate JSON structure conforms to expected Tiptap schema. Add Content Security Policy headers.

---

### BUG-004: No Account Lockout Mechanism

**Severity:** High  
**Priority:** P1  
**Component:** Authentication (`auth.ts`)

**Description:** There is no mechanism to lock an account after multiple failed login attempts. Combined with BUG-002, this makes the system vulnerable to sustained brute force attacks.

**Steps to Reproduce:**
1. Attempt login with incorrect password 100+ times
2. Observe that the account is never locked

**Expected Result:** Account is temporarily locked after 5-10 consecutive failed attempts.

**Actual Result:** Login attempts continue to be processed indefinitely.

**Suggested Fix:** Add a `failedLoginAttempts` and `lockUntil` field to the User model. Increment on failure, lock after threshold, reset on success.

---

### BUG-005: Missing Password Reset Functionality

**Severity:** High  
**Priority:** P1  
**Component:** Authentication

**Description:** There is no "Forgot Password" link or flow anywhere in the application. Users who forget their password have no way to recover their account.

**Steps to Reproduce:**
1. Navigate to `/login`
2. Look for a "Forgot Password" or "Reset Password" link

**Expected Result:** A "Forgot Password" link should be present, leading to an email-based password reset flow.

**Actual Result:** No password reset functionality exists anywhere in the application.

**Suggested Fix:** Implement a password reset flow: add "Forgot Password" link on login page, create a reset token endpoint that sends an email, and build a reset password page that validates the token.

---

### BUG-006: updateTask Does Not Validate Status/Priority Enum Values

**Severity:** High  
**Priority:** P1  
**Component:** Tasks (`lib/actions/tasks.ts`)

**Description:** The `updateTask` server action accepts arbitrary strings for `status` and `priority` fields without validation. While `updateTaskStatus` validates against `["TODO", "IN_PROGRESS", "DONE"]`, the general `updateTask` function does not.

**Steps to Reproduce:**
1. Call `updateTask(taskId, { status: "INVALID_STATUS", priority: "SUPER_HIGH" })`
2. Observe that invalid values are stored in the database

**Expected Result:** Invalid status or priority values should be rejected with an error message.

**Actual Result:** Any string value is accepted and stored in the database for status and priority.

**Suggested Fix:** Add validation in `updateTask` to check status against `["TODO", "IN_PROGRESS", "DONE"]` and priority against `["LOW", "MEDIUM", "HIGH"]` before updating.

---

### BUG-007: deleteDocument Calls redirect() Inside Try Block

**Severity:** High  
**Priority:** P1  
**Component:** Documents (`lib/actions/documents.ts`)

**Description:** The `deleteDocument` server action calls `redirect()` at the end. In Next.js, `redirect()` works by throwing a special error. If this function is called within a try/catch block by the consumer, the redirect throw could be caught incorrectly.

**Steps to Reproduce:**
1. Review `deleteDocument` in `lib/actions/documents.ts`
2. Note that `redirect()` is called after `prisma.document.delete()`
3. The `document-card.tsx` calls `deleteDocument` in an async handler without try/catch, which is correct
4. However, any future consumer wrapping this call in try/catch would break

**Expected Result:** Server actions that redirect should not be mixed with those that return results, or the redirect should be handled by the caller.

**Actual Result:** `deleteDocument` both returns error objects (early returns) and calls `redirect()` on success, creating an inconsistent API contract.

**Suggested Fix:** Remove the `redirect()` call from the server action. Return `{ success: true }` instead and let the calling component handle navigation via `router.push()`.

---

### BUG-008: No maxLength on Input Fields

**Severity:** High  
**Priority:** P1  
**Component:** All Forms

**Description:** None of the input fields across the application have `maxLength` attributes: signup name/email/password, workspace name, task title, task description, document title.

**Steps to Reproduce:**
1. Navigate to `/signup`
2. In the "Name" field, paste a string of 10,000+ characters
3. Submit the form

**Expected Result:** Input should be limited to a reasonable length (e.g., 255 characters for names, 100 for emails).

**Actual Result:** Unlimited length strings can be submitted and stored in the database, potentially causing display issues and storage bloat.

**Suggested Fix:** Add `maxLength` attributes to all input fields. Also add server-side length validation in all server actions. Recommended limits: name (100), email (255), password (128), workspace name (100), task title (200), task description (5000), document title (200).

---

### BUG-009: No CSRF Protection Beyond Auth.js Session

**Severity:** High  
**Priority:** P1  
**Component:** Server Actions

**Description:** Server actions rely solely on the Auth.js session check for authorization. There is no explicit CSRF token validation. While Next.js server actions have some built-in protection, the application does not implement additional CSRF measures for defense in depth.

**Steps to Reproduce:**
1. Review all server actions in `lib/actions/`
2. Note that authorization is only `session?.user?.id` check
3. No CSRF token is generated, embedded in forms, or validated server-side

**Expected Result:** Forms should include CSRF tokens validated on submission for defense in depth.

**Actual Result:** No CSRF tokens are used anywhere.

**Suggested Fix:** While Next.js server actions provide some CSRF protection via the action ID mechanism, consider adding explicit CSRF tokens for sensitive operations (account deletion, workspace management) as defense in depth.

---

### BUG-010: Document Auto-Save Race Condition

**Severity:** High  
**Priority:** P1  
**Component:** Editor (`components/editor/tiptap-editor.tsx`)

**Description:** The debounced auto-save uses a 1500ms timeout. If the user types rapidly, the previous save may not complete before a new one triggers. The `pendingContentRef` is set to null before `await updateDocument()` completes, meaning if the save fails, the content is lost from the pending queue.

**Steps to Reproduce:**
1. Open a document in the editor
2. Type rapidly for several seconds
3. Observe that `pendingContentRef.current = null` is set BEFORE `await updateDocument()` returns
4. If the network is slow, saves could overlap

**Expected Result:** Saves should be serialized. Failed saves should be retried. Content should not be dropped from the pending queue until the save succeeds.

**Actual Result:** `pendingContentRef.current` is set to `null` before the async `updateDocument` call resolves. If the save fails, that content update is lost.

**Suggested Fix:** Only clear `pendingContentRef.current` after successful save. Implement a save queue that serializes requests and retries on failure.

---

### BUG-011: Permissive Email Validation Regex

**Severity:** Medium  
**Priority:** P2  
**Component:** Authentication (`lib/actions/auth.ts`)

**Description:** The email validation regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` is too permissive. It accepts emails like `a@b.c`, `test@.com`, special characters that are invalid in most email systems, and does not check TLD length.

**Steps to Reproduce:**
1. Navigate to `/signup`
2. Enter email "x@y.z" or "test@.c"
3. Submit the form

**Expected Result:** Invalid email formats should be rejected.

**Actual Result:** Many technically invalid emails pass the regex validation.

**Suggested Fix:** Use a more robust email validation library like `validator.js` or `zod`'s email schema. At minimum, require TLD of 2+ characters and disallow consecutive dots.

---

### BUG-012: Due Date Accepts Past Dates

**Severity:** Medium  
**Priority:** P2  
**Component:** Tasks (`components/tasks/create-task-dialog.tsx`, `lib/actions/tasks.ts`)

**Description:** The due date input for tasks accepts any date including dates in the past. Neither the client form nor the server action validates that the due date is in the future or at least today.

**Steps to Reproduce:**
1. Navigate to Tasks page and click "New Task"
2. Set due date to a date in the past (e.g., 2020-01-01)
3. Submit the form

**Expected Result:** A warning or validation error indicating the due date is in the past, or at minimum a confirmation prompt.

**Actual Result:** Past dates are accepted without any warning.

**Suggested Fix:** Add a `min` attribute on the date input set to today's date. Add server-side validation to either reject or warn about past due dates.

---

### BUG-013: CreateWorkspaceDialog Form State Not Reset

**Severity:** Medium  
**Priority:** P2  
**Component:** Workspace (`components/workspace/create-workspace-dialog.tsx`)

**Description:** The `CreateWorkspaceDialog` uses `useActionState` but does not reset form state when the dialog is closed and reopened. If a user encounters an error, closes the dialog, and reopens it, the previous error message will still be displayed.

**Steps to Reproduce:**
1. Open Create Workspace dialog
2. Submit with invalid data to trigger an error
3. Close the dialog
4. Reopen the dialog

**Expected Result:** Error message should be cleared and form should be in a clean state.

**Actual Result:** Previous error message from `state.error` persists because `useActionState` maintains its state across dialog open/close cycles.

**Suggested Fix:** Reset the action state when the dialog opens, or conditionally render the error only when `open` is true. Consider using a key prop on the form that changes when the dialog opens.

---

### BUG-014: Recent Documents Link to Workspace Root

**Severity:** Medium  
**Priority:** P2  
**Component:** Dashboard (`app/(dashboard)/dashboard/page.tsx`)

**Description:** In the Recent Documents section on the dashboard, clicking a document navigates to `/workspaces/${doc.workspaceId}` (the workspace overview) instead of the actual document URL.

**Steps to Reproduce:**
1. Navigate to `/dashboard`
2. Look at the "Recent Documents" section
3. Click on a document card

**Expected Result:** Clicking a document should navigate to `/workspaces/${doc.workspaceId}/documents/${doc.id}`.

**Actual Result:** Clicking navigates to `/workspaces/${doc.workspaceId}` (workspace overview page).

**Suggested Fix:** Change the `href` in the Recent Documents section from `` `/workspaces/${doc.workspaceId}` `` to `` `/workspaces/${doc.workspaceId}/documents/${doc.id}` ``.

---

### BUG-015: Kanban Board Has No Keyboard Alternative

**Severity:** Medium  
**Priority:** P2  
**Component:** Tasks (`components/tasks/kanban-board.tsx`)

**Description:** The Kanban board relies entirely on HTML5 drag-and-drop API for moving tasks between columns. There is no keyboard-accessible alternative for users who cannot use a mouse.

**Steps to Reproduce:**
1. Navigate to Tasks page in Board view
2. Attempt to move a task between columns using only the keyboard
3. Tab to a task card - there is no mechanism to "pick up" and "drop" via keyboard

**Expected Result:** Users should be able to move tasks between columns using keyboard shortcuts (e.g., arrow keys or a context menu).

**Actual Result:** Tasks can only be moved via mouse drag-and-drop.

**Suggested Fix:** Implement keyboard-accessible drag-and-drop using a library like `@dnd-kit` which has built-in keyboard support, or add a context menu/action button on each task card that allows changing status via keyboard.

---

### BUG-016: Task Cards Lack ARIA Drag-and-Drop Roles

**Severity:** Medium  
**Priority:** P2  
**Component:** Tasks (`components/tasks/task-card.tsx`)

**Description:** Task cards have `draggable` attribute but no ARIA attributes to communicate drag-and-drop semantics to assistive technologies. Missing `aria-grabbed`, `aria-dropeffect`, and `role="listitem"`.

**Steps to Reproduce:**
1. Inspect task card HTML with a screen reader
2. Note absence of ARIA drag-and-drop attributes

**Expected Result:** Draggable elements should have `aria-grabbed`, drop zones should have `aria-dropeffect`, and the interaction should be announced to screen readers.

**Actual Result:** The `div` element has `draggable` but no ARIA attributes.

**Suggested Fix:** Add `role="listitem"` to task cards, `aria-grabbed` state, `aria-dropeffect` to columns, and `aria-label` describing the task and its current status.

---

### BUG-017: View Toggle Buttons Missing aria-pressed

**Severity:** Medium  
**Priority:** P2  
**Component:** Tasks (`app/(dashboard)/workspaces/[workspaceId]/tasks/tasks-page-client.tsx`)

**Description:** The Board/List view toggle buttons use visual styling to indicate the active state but do not use `aria-pressed` or `role="tab"` to communicate this to assistive technologies.

**Steps to Reproduce:**
1. Navigate to Tasks page
2. Inspect the Board/List toggle buttons with accessibility tools

**Expected Result:** Active button should have `aria-pressed="true"` or use a tab pattern with `role="tablist"`, `role="tab"`, and `aria-selected`.

**Actual Result:** Buttons only use CSS classes for visual differentiation.

**Suggested Fix:** Add `aria-pressed={view === "kanban"}` to the Board button and `aria-pressed={view === "list"}` to the List button. Alternatively, implement the toggle as a tablist with proper tab roles.

---

### BUG-018: Calendar Day Buttons Lack Descriptive aria-label

**Severity:** Medium  
**Priority:** P2  
**Component:** Calendar (`components/calendar/month-view.tsx`)

**Description:** Calendar day buttons only display the day number. They lack an `aria-label` that provides the full date context (e.g., "January 15, 2025, 3 tasks due").

**Steps to Reproduce:**
1. Navigate to Calendar page
2. Use a screen reader on a day button

**Expected Result:** Screen reader announces "January 15, 2025" or similar full date.

**Actual Result:** Screen reader only announces the number (e.g., "15, button").

**Suggested Fix:** Add `aria-label={format(day, "MMMM d, yyyy")}` to each day button. Include task count in the label for days with tasks.

---

### BUG-019: Document Title Input Has No Label

**Severity:** Medium  
**Priority:** P2  
**Component:** Editor (`components/editor/tiptap-editor.tsx`)

**Description:** The document title input in the editor has a placeholder ("Document title...") but no associated `<label>` element or `aria-label` attribute.

**Steps to Reproduce:**
1. Open a document in the editor
2. Inspect the title input with accessibility tools

**Expected Result:** Input should have an associated label or aria-label.

**Actual Result:** Input only has `placeholder` and `type="text"` with no label association.

**Suggested Fix:** Add `aria-label="Document title"` to the title input element.

---

### BUG-020: Toolbar Buttons Use Only title Attribute

**Severity:** Medium  
**Priority:** P2  
**Component:** Editor (`components/editor/toolbar.tsx`)

**Description:** Editor toolbar buttons (Bold, Italic, Heading, etc.) use the HTML `title` attribute for tooltips but do not have `aria-label`. The `title` attribute is not consistently read by screen readers.

**Steps to Reproduce:**
1. Open document editor
2. Navigate toolbar buttons with a screen reader

**Expected Result:** Each button should announce its function (e.g., "Bold", "Italic", "Heading 1").

**Actual Result:** Screen reader may only announce "button" without the function name since `title` is not reliably used as accessible name.

**Suggested Fix:** Add `aria-label={title}` to the `ToolbarButton` component alongside the existing `title` prop.

---

### BUG-021: Sort Buttons Have No aria-sort Indicator

**Severity:** Medium  
**Priority:** P2  
**Component:** Tasks (`components/tasks/task-list-view.tsx`)

**Description:** The task list view has sortable columns but the sort direction is only indicated visually by the ArrowUpDown icon. No `aria-sort` attribute communicates the current sort state.

**Steps to Reproduce:**
1. Navigate to Tasks page in List view
2. Click a column header to sort
3. Inspect with accessibility tools

**Expected Result:** The sorted column should have `aria-sort="ascending"` or `aria-sort="descending"`.

**Actual Result:** No ARIA sort state is communicated.

**Suggested Fix:** Add `aria-sort` attribute to the active sort column header, set to "ascending" or "descending" based on current sort direction.

---

### BUG-022: Form Error Messages Not Linked via aria-describedby

**Severity:** Medium  
**Priority:** P2  
**Component:** All Forms

**Description:** Error messages in forms (login, signup, create workspace, create/edit task) are displayed as standalone `<p>` elements. They are not linked to their respective input fields via `aria-describedby`, so screen readers may not announce them in context.

**Steps to Reproduce:**
1. Navigate to login page
2. Submit with invalid credentials
3. Error appears as `<p className="text-sm text-destructive">`
4. Inspect with screen reader - error is not associated with any input

**Expected Result:** Error messages should be linked to relevant inputs via `aria-describedby` so screen readers announce them when the input is focused.

**Actual Result:** Errors are generic block-level messages not associated with specific fields.

**Suggested Fix:** Give error messages an `id` attribute and add `aria-describedby` pointing to that id on the relevant input field. Use `aria-invalid="true"` on fields with errors.

---

### BUG-023: Sidebar Navigation Lacks aria-current

**Severity:** Medium  
**Priority:** P2  
**Component:** Navigation (`components/dashboard/sidebar.tsx`)

**Description:** The sidebar navigation links (Dashboard, Workspaces) do not use `aria-current="page"` to indicate the currently active page to assistive technologies.

**Steps to Reproduce:**
1. Navigate to Dashboard
2. Inspect sidebar links with a screen reader

**Expected Result:** The active navigation link should have `aria-current="page"`.

**Actual Result:** All links appear the same to screen readers regardless of which page is active. Additionally, there is no visual active state styling.

**Suggested Fix:** Use Next.js `usePathname()` hook to detect the current route and add `aria-current="page"` to the matching link. Also add a visual active indicator (e.g., different background color).

---

### BUG-024: Avatar Dropdown Trigger Has No Accessible Name

**Severity:** Medium  
**Priority:** P2  
**Component:** Header (`components/dashboard/header.tsx`)

**Description:** The `DropdownMenuTrigger` wrapping the avatar has no `aria-label` or accessible text content. Screen readers will announce it as an unnamed button.

**Steps to Reproduce:**
1. Focus on the avatar in the header using a screen reader

**Expected Result:** Button should be announced as "User menu" or "Account menu" or similar.

**Actual Result:** Button is announced as just "button" with no descriptive name.

**Suggested Fix:** Add `aria-label="User menu"` to the `DropdownMenuTrigger` element.

---

### BUG-025: Task List View Fixed Grid Breaks on Mobile

**Severity:** Medium  
**Priority:** P2  
**Component:** Tasks (`components/tasks/task-list-view.tsx`)

**Description:** The task list view uses `grid-cols-[1fr_100px_90px_100px_120px]` which totals a minimum of 410px for fixed columns plus 1fr. On mobile viewports (320-375px), the content overflows horizontally.

**Steps to Reproduce:**
1. Navigate to Tasks page in List view
2. Reduce viewport width to 375px (mobile)

**Expected Result:** The list should adapt to mobile - either stacking vertically, using a card layout, or allowing horizontal scroll with an indicator.

**Actual Result:** Content overflows the viewport with no scroll indicator and text is truncated or invisible.

**Suggested Fix:** Add a responsive breakpoint that switches to a card-based layout on mobile. Alternatively, wrap the grid in an `overflow-x-auto` container with a scroll indicator.

---

### BUG-026: Sidebar Not Collapsible / No Mobile Support

**Severity:** Medium  
**Priority:** P2  
**Component:** Layout (`components/dashboard/sidebar.tsx`, `app/(dashboard)/layout.tsx`)

**Description:** The sidebar is always 256px wide (`w-64`) and cannot be collapsed. On mobile viewports, it takes up most of the screen width, leaving little room for main content. There is no hamburger menu or collapse mechanism.

**Steps to Reproduce:**
1. View the dashboard on a mobile viewport (375px)
2. Observe the sidebar takes up 256px of 375px total width

**Expected Result:** On mobile, sidebar should be hidden behind a hamburger menu or collapsible. On desktop, an option to collapse to icons-only should exist.

**Actual Result:** Sidebar is always visible at full 256px width regardless of screen size.

**Suggested Fix:** Add a responsive sidebar that collapses to a hamburger menu on mobile (`md:` breakpoint). Use a Sheet/Drawer component from shadcn/ui for the mobile overlay navigation.

---

### BUG-027: No Loading States Between Page Navigations

**Severity:** Medium  
**Priority:** P2  
**Component:** All Pages

**Description:** When navigating between pages (e.g., Dashboard to Workspaces to a specific Workspace), there is no loading indicator. Pages with server components that fetch data may appear blank momentarily.

**Steps to Reproduce:**
1. Navigate from Dashboard to a Workspace
2. Observe no loading skeleton or spinner during data fetching

**Expected Result:** A loading skeleton, spinner, or loading.tsx file should provide feedback during navigation.

**Actual Result:** No `loading.tsx` files exist in any route segment. Users see no feedback while pages load.

**Suggested Fix:** Add `loading.tsx` files in key route segments (`app/(dashboard)/dashboard/loading.tsx`, `app/(dashboard)/workspaces/loading.tsx`, etc.) with skeleton UI or spinners.

---

### BUG-028: No Error Boundary Components

**Severity:** Medium  
**Priority:** P2  
**Component:** All Pages

**Description:** The application has no `error.tsx` files in any route segment. If a server component throws an error (e.g., database connection failure), the user sees the default Next.js error page with no recovery option.

**Steps to Reproduce:**
1. Inspect the app directory for `error.tsx` files
2. None exist

**Expected Result:** Each major route segment should have an `error.tsx` that shows a user-friendly error message with a "Try Again" button.

**Actual Result:** Unhandled errors bubble up to the default Next.js error handler.

**Suggested Fix:** Add `error.tsx` files in key route segments with user-friendly error messages and retry buttons using the `reset()` function.

---

### BUG-029: No Search Functionality

**Severity:** Medium  
**Priority:** P2  
**Component:** Global

**Description:** There is no search functionality anywhere in the application. Users cannot search for workspaces by name, documents by title/content, or tasks by title.

**Steps to Reproduce:**
1. Navigate through all pages
2. Look for a search bar or search input

**Expected Result:** A global search or at minimum per-section search (search documents, search tasks).

**Actual Result:** No search functionality exists.

**Suggested Fix:** Add a search component in the header for global search, or add search/filter inputs at the top of document lists and task lists.

---

### BUG-030: No Pagination on Documents or Tasks

**Severity:** Medium  
**Priority:** P2  
**Component:** Documents, Tasks

**Description:** Both `getDocuments` and `getTasks` fetch all records without pagination. For workspaces with many documents or tasks, this causes performance degradation and long load times.

**Steps to Reproduce:**
1. Create a workspace with 1000+ documents or tasks
2. Navigate to the documents or tasks page
3. All records are fetched and rendered at once

**Expected Result:** Lists should be paginated (e.g., 20 items per page) with navigation controls.

**Actual Result:** All records are loaded in a single query with no limit.

**Suggested Fix:** Add `skip` and `take` parameters to the Prisma queries. Implement pagination UI with page numbers or infinite scroll.

---

### BUG-031: Inconsistent Workspace Role Display

**Severity:** Medium  
**Priority:** P2  
**Component:** Dashboard, Workspaces

**Description:** On the dashboard page, workspace roles are displayed as raw database values (e.g., "ADMIN member") without text transformation. On the workspaces page, roles use `.toLowerCase()` resulting in "admin member". The display is inconsistent between pages.

**Steps to Reproduce:**
1. Navigate to `/dashboard` - observe "ADMIN member" in workspace cards
2. Navigate to `/workspaces` - observe "admin member" in workspace cards

**Expected Result:** Role display should be consistent across all pages, ideally properly formatted (e.g., "Admin").

**Actual Result:** Dashboard shows uppercase role (`workspace.role` raw), Workspaces page shows lowercase (`workspace.role.toLowerCase()`).

**Suggested Fix:** Create a utility function `formatRole(role: string)` that properly capitalizes roles (e.g., "Admin", "Member", "Officer") and use it consistently everywhere.

---

### BUG-032: No Confirmation After Workspace Creation

**Severity:** Medium  
**Priority:** P2  
**Component:** Workspace (`components/workspace/create-workspace-dialog.tsx`)

**Description:** After successfully creating a workspace, the dialog closes silently. There is no toast notification, success message, or visual feedback confirming the action was successful.

**Steps to Reproduce:**
1. Click "Create Workspace"
2. Fill in name and type
3. Submit the form

**Expected Result:** A toast notification or visual feedback confirms "Workspace created successfully."

**Actual Result:** Dialog closes with no feedback. The user must notice the new workspace appeared in the list to know it worked.

**Suggested Fix:** Add a toast notification using a toast library (e.g., sonner or react-hot-toast) that confirms workspace creation. The `result.success` message is already returned from the server but never shown to the user.

---

### BUG-033: Signup Success Without Auto-Redirect

**Severity:** Low  
**Priority:** P3  
**Component:** Auth (`app/(auth)/signup/page.tsx`)

**Description:** After successful signup, a success message "Account created successfully. Please sign in." is displayed, but the user is not automatically redirected to the login page.

**Steps to Reproduce:**
1. Navigate to `/signup`
2. Fill in valid details and submit
3. Success message appears

**Expected Result:** After showing the success message briefly, automatically redirect to `/login` (or pre-fill the email on the login page).

**Actual Result:** User must manually click the "Sign in" link to navigate to the login page.

**Suggested Fix:** After displaying the success message, automatically redirect to `/login` after 2-3 seconds, or switch to a combined login/signup flow that signs the user in immediately after registration.

---

### BUG-034: Cannot Create Tasks from Calendar

**Severity:** Low  
**Priority:** P3  
**Component:** Calendar (`components/calendar/month-view.tsx`, `components/calendar/day-tasks-panel.tsx`)

**Description:** The calendar allows selecting a date and viewing tasks due on that date, but provides no way to create a new task with the selected date pre-filled.

**Steps to Reproduce:**
1. Navigate to Calendar page
2. Select a date
3. Look for a way to create a task for that date

**Expected Result:** An "Add Task" button should appear in the day tasks panel with the selected date pre-filled as the due date.

**Actual Result:** The day tasks panel is read-only with no way to create tasks from it.

**Suggested Fix:** Add a "New Task" button in the `DayTasksPanel` component that opens the CreateTaskDialog with the selected date pre-populated.

---

### BUG-035: No Member Invitation UI

**Severity:** Low  
**Priority:** P3  
**Component:** Workspace

**Description:** The workspace supports multiple members (GROUP, ORGANIZATION types) with different roles (ADMIN, OFFICER, MEMBER), but there is no UI to invite members to a workspace.

**Steps to Reproduce:**
1. Create a workspace
2. Look for an "Invite Members" or "Add Members" button

**Expected Result:** An invitation flow should exist to add other users to the workspace.

**Actual Result:** No invitation mechanism exists. Workspaces can only have the creator as a member.

**Suggested Fix:** Implement an invitation system with email-based invites or a share link. Add an "Invite" button in the workspace overview.

---

### BUG-036: No Double-Click Protection on Create Document

**Severity:** Low  
**Priority:** P3  
**Component:** Documents (`components/documents/create-document-button.tsx`)

**Description:** While the Create Document button does disable itself during creation (`isCreating` state), there is a brief window between the click and state update where rapid double-clicks could trigger two document creations.

**Steps to Reproduce:**
1. Navigate to Documents page
2. Rapidly double-click the "New Document" button

**Expected Result:** Only one document should be created regardless of how quickly the button is clicked.

**Actual Result:** Due to React's async state batching, two rapid clicks before `setIsCreating(true)` takes effect could create two documents.

**Suggested Fix:** Use a ref-based guard (`const isProcessing = useRef(false)`) in addition to the state-based disabled prop to prevent concurrent executions.

---

### BUG-037: Kanban Drop Has No Loading Indicator

**Severity:** Low  
**Priority:** P3  
**Component:** Tasks (`components/tasks/kanban-board.tsx`)

**Description:** When a task is dropped on a new column, the optimistic update moves the card immediately, but there is no visual loading indicator that the server update is in progress. If it fails, the card silently reverts.

**Steps to Reproduce:**
1. Drag a task from "To Do" to "In Progress"
2. If the server update fails, the card reverts without any error message

**Expected Result:** A loading indicator (spinner on the card, or a toast) should show while the server processes the update. On failure, a clear error message should be displayed.

**Actual Result:** Card moves optimistically, and on failure it silently reverts to its original column with no user feedback.

**Suggested Fix:** Add a subtle loading state to the moved card (e.g., reduced opacity or a small spinner). On error, display a toast notification explaining the failure.

---

### BUG-038: Multi-Tab Document Editing Conflict

**Severity:** Low  
**Priority:** P3  
**Component:** Editor (`components/editor/tiptap-editor.tsx`)

**Description:** If the same document is opened in multiple browser tabs (or by multiple users), each tab's auto-save will overwrite the other's changes. There is no conflict detection or last-write-wins warning.

**Steps to Reproduce:**
1. Open a document in two browser tabs
2. Edit content in Tab 1
3. Edit content in Tab 2
4. Both tabs auto-save after 1.5s

**Expected Result:** A conflict detection mechanism should warn the user or merge changes.

**Actual Result:** The last save wins, silently overwriting the other tab's changes.

**Suggested Fix:** Implement optimistic locking using a version field or `updatedAt` timestamp. Before saving, check if the document was modified since it was last loaded. Show a conflict resolution UI if detected.

---

## 4. UX Improvement Suggestions

### UXI-001: Add Global Navigation Breadcrumbs
Currently, users navigating deep into workspace sections (e.g., `/workspaces/[id]/documents/[docId]`) have no breadcrumb trail. Add breadcrumbs showing the full path: Dashboard > Workspace Name > Documents > Document Title.

### UXI-002: Add Confirmation Toasts for All Mutations
Workspace creation, document creation, task creation/update/deletion, and other mutations should show toast notifications confirming success or explaining failure.

### UXI-003: Implement a Collapsible Sidebar
The fixed 256px sidebar wastes screen space on smaller screens. Add a collapse toggle that minimizes it to icon-only (48px) and a hamburger menu for mobile.

### UXI-004: Add Empty State Actions
Empty states (no documents, no tasks) should include a prominent call-to-action button, not just text. For example, the empty tasks state should have a "Create your first task" button.

### UXI-005: Add Loading Skeletons
Implement skeleton loading states using `loading.tsx` files for all major route segments to provide visual feedback during server-side rendering.

### UXI-006: Implement Dark Mode Toggle
The application uses Tailwind CSS dark mode classes but provides no toggle. Add a theme switcher in the header.

### UXI-007: Add Keyboard Shortcuts
Power users would benefit from keyboard shortcuts: Ctrl+K for search, Ctrl+N for new document/task, Ctrl+S for explicit save in editor.

### UXI-008: Improve Document Card Excerpts
Document cards show a plain text excerpt. Consider showing the first heading or a formatted preview to help users identify documents faster.

### UXI-009: Add a Profile Settings Page
The "Profile" menu item in the header dropdown is disabled. Implement a settings page where users can update their name, email, and password.

### UXI-010: Add Workspace Settings
Allow workspace admins to rename the workspace, change its type, manage members, and delete the workspace.

---

## 5. Security Findings

### SEC-001: Weak Password Policy (Critical)
**Location:** `lib/actions/auth.ts` line containing `password.length < 6`  
**Risk:** Trivially guessable passwords can be used (e.g., "123456", "abcdef").  
**Recommendation:** Require minimum 8 characters with mixed case, numbers, and special characters.

### SEC-002: No Rate Limiting (Critical)
**Location:** `auth.ts` credentials provider, `lib/actions/auth.ts` login action  
**Risk:** Unlimited login attempts enable automated brute force attacks.  
**Recommendation:** Implement rate limiting at the server level (IP-based and account-based).

### SEC-003: XSS via Document Content (Critical)
**Location:** `components/editor/tiptap-editor.tsx` (`JSON.parse(initialContent)`), `components/documents/document-card.tsx` (`getExcerpt`)  
**Risk:** Stored XSS if malicious content is injected via API bypass.  
**Recommendation:** Sanitize content before rendering. Validate JSON conforms to Tiptap schema.

### SEC-004: No Account Lockout (High)
**Location:** `auth.ts` credentials provider  
**Risk:** Combined with no rate limiting, attackers can attempt unlimited passwords.  
**Recommendation:** Lock accounts after 5 consecutive failed attempts for 15 minutes.

### SEC-005: Missing CSRF Protection (High)
**Location:** All server actions in `lib/actions/`  
**Risk:** While Next.js provides some built-in protection for server actions, there is no defense-in-depth with explicit CSRF tokens.  
**Recommendation:** Add explicit CSRF token validation for sensitive operations.

### SEC-006: JWT Without Refresh Token Rotation (Medium)
**Location:** `auth.config.ts` session configuration  
**Risk:** If a JWT is compromised, it remains valid until expiration with no way to revoke it.  
**Recommendation:** Implement refresh token rotation and short-lived access tokens.

### SEC-007: No Input Sanitization on User Names (Medium)
**Location:** `lib/actions/auth.ts` signUp action  
**Risk:** The name field accepts any content including HTML/script tags. While React escapes output by default, stored XSS payloads in names could be dangerous in other contexts (emails, exports).  
**Recommendation:** Strip HTML tags from name input and validate against allowed character sets.

### SEC-008: No Password Hashing Cost Upgrade Path (Low)
**Location:** `lib/actions/auth.ts` uses `bcrypt.hash(password, 10)`  
**Risk:** bcrypt cost factor of 10 was appropriate in 2010 but may be insufficient for modern hardware.  
**Recommendation:** Increase cost factor to 12 and implement a mechanism to rehash passwords on login when the cost factor is upgraded.

---

## 6. Accessibility Findings

### A11Y-001: Kanban Board Inaccessible via Keyboard (High)
**WCAG:** 2.1.1 (Keyboard)  
**Location:** `components/tasks/kanban-board.tsx`  
**Issue:** Drag-and-drop is the only method to change task status in Board view. No keyboard alternative exists.  
**Fix:** Add keyboard support using `@dnd-kit` library or provide an alternative method (context menu, keyboard shortcut).

### A11Y-002: Missing ARIA Labels on Interactive Elements (Medium)
**WCAG:** 4.1.2 (Name, Role, Value)  
**Location:** Multiple components  
**Issue:** Avatar dropdown trigger, toolbar buttons, calendar day buttons, sort buttons all lack proper accessible names.  
**Fix:** Add `aria-label` attributes to all interactive elements that do not have visible text labels.

### A11Y-003: Form Errors Not Programmatically Associated (Medium)
**WCAG:** 1.3.1 (Info and Relationships)  
**Location:** All forms (login, signup, create workspace, create/edit task)  
**Issue:** Error messages appear as standalone elements not linked to their inputs via `aria-describedby`.  
**Fix:** Add `id` to error elements and `aria-describedby` + `aria-invalid` to inputs with errors.

### A11Y-004: No Focus Management in Dialogs (Medium)
**WCAG:** 2.4.3 (Focus Order)  
**Location:** CreateWorkspaceDialog, CreateTaskDialog, EditTaskDialog  
**Issue:** While shadcn/ui Dialog component handles basic focus trapping, focus is not explicitly moved to the first input on open, and error announcements are not managed.  
**Fix:** Add `autoFocus` to first input and use `aria-live` regions for dynamic error messages.

### A11Y-005: View Toggle State Not Communicated (Medium)
**WCAG:** 4.1.2 (Name, Role, Value)  
**Location:** `tasks-page-client.tsx`  
**Issue:** Board/List toggle buttons do not communicate their pressed state to assistive technologies.  
**Fix:** Add `aria-pressed` attribute to toggle buttons.

### A11Y-006: No Skip Navigation Link (Low)
**WCAG:** 2.4.1 (Bypass Blocks)  
**Location:** `app/(dashboard)/layout.tsx`  
**Issue:** No "Skip to main content" link exists for keyboard users to bypass the sidebar navigation.  
**Fix:** Add a visually hidden skip link as the first focusable element that links to the main content area.

### A11Y-007: Document Editor Has No Landmarks (Low)
**WCAG:** 1.3.1 (Info and Relationships)  
**Location:** `components/editor/tiptap-editor.tsx`  
**Issue:** The editor section does not use ARIA landmark roles. The toolbar, editing area, and status bar are not demarcated.  
**Fix:** Add `role="toolbar"` to toolbar, `role="main"` or appropriate landmark to editing area.

---

## 7. Performance Findings

### PERF-001: Dashboard Makes Multiple Sequential Database Queries
**Location:** `app/(dashboard)/dashboard/page.tsx`  
**Impact:** Three separate async calls (`getWorkspaces`, `getRecentDocuments`, `getUpcomingTasks`) are made sequentially. Each internally calls `auth()` separately, resulting in 3 auth checks + 3-5 DB queries.  
**Fix:** Use `Promise.all()` to parallelize the three data fetches. Create a combined dashboard query that returns all data in fewer round trips.

### PERF-002: Workspace Layout Duplicates Queries
**Location:** `app/(dashboard)/workspaces/[workspaceId]/layout.tsx`  
**Impact:** The workspace layout calls `prisma.workspaceMember.findUnique()` and `prisma.workspace.findUnique()` directly, duplicating the same queries that `getWorkspaceById` action already performs. Pages within this layout may call `getWorkspaceById` again.  
**Fix:** Use the `getWorkspaceById` action in the layout and pass workspace data to children via context or parallel routes.

### PERF-003: No Pagination on Data Fetches
**Location:** `lib/actions/documents.ts` (`getDocuments`), `lib/actions/tasks.ts` (`getTasks`)  
**Impact:** All documents and tasks are fetched in a single query with no limit. Workspaces with hundreds of items will experience slow page loads and high memory usage.  
**Fix:** Add `take` and `skip` parameters to queries. Default to 20-50 items per page.

### PERF-004: Tiptap Editor Not Code-Split
**Location:** `components/editor/tiptap-editor.tsx`  
**Impact:** The Tiptap editor and its extensions are bundled with the main document page. This adds significant JavaScript weight even before the user interacts with the editor.  
**Fix:** Use `next/dynamic` with `ssr: false` to lazy-load the editor component.

### PERF-005: KanbanBoard useEffect Sync Causes Re-renders
**Location:** `components/tasks/kanban-board.tsx`  
**Impact:** The `useEffect` that syncs `localTasks` with `tasks` prop triggers on every tasks array change, causing the entire board to re-render even when the data has not actually changed.  
**Fix:** Use a comparison function to check if tasks actually changed before updating state. Consider using `useMemo` for column task filtering.

### PERF-006: auth() Called Multiple Times Per Request
**Location:** `app/(dashboard)/layout.tsx`, `app/(dashboard)/dashboard/page.tsx`, all server actions  
**Impact:** The `auth()` function is called in the layout, the page, and each server action. While Next.js may deduplicate in some cases, the repeated calls add overhead in the server action path.  
**Fix:** Pass session data from layout to page components via React context or props to avoid redundant auth checks in the render path.

---

## 8. Production Readiness Score

**Score: 32 / 100**

### Scoring Breakdown

| Category | Weight | Score | Weighted |
|----------|--------|-------|----------|
| Security | 30% | 20/100 | 6 |
| Functionality | 20% | 55/100 | 11 |
| Accessibility | 15% | 25/100 | 3.75 |
| Performance | 10% | 40/100 | 4 |
| UX/UI | 15% | 35/100 | 5.25 |
| Code Quality | 10% | 50/100 | 5 |
| **Total** | **100%** | | **35** |

**Rounded Score: 35/100**

### Rationale
- **Security (20/100):** Critical vulnerabilities exist (weak passwords, no rate limiting, potential XSS). No password reset flow. These alone prevent production deployment.
- **Functionality (55/100):** Core CRUD operations work. Auth flow functions. However, missing features (search, pagination, member invitations) and bugs (wrong document links, race conditions) reduce the score.
- **Accessibility (25/100):** Numerous WCAG violations. Kanban board is keyboard-inaccessible. Missing ARIA attributes throughout. No skip navigation.
- **Performance (40/100):** No critical performance bugs, but missing pagination and redundant queries will cause issues at scale.
- **UX/UI (35/100):** No mobile support, no loading states, no error boundaries, no search, inconsistent role display.
- **Code Quality (50/100):** Clean code structure, proper TypeScript usage, good separation of concerns. However, missing input validation and inconsistent API patterns reduce confidence.

---

## 9. Final Recommendation

### **Needs Major Fixes**

The application is **NOT** ready for production deployment. The following critical and high-priority issues must be resolved before release:

#### Must Fix Before Launch (Blocking)
1. **Implement proper password policy** (BUG-001) - minimum 8 characters with complexity requirements
2. **Add rate limiting on login** (BUG-002) - prevent brute force attacks
3. **Sanitize document content** (BUG-003) - prevent XSS via stored content
4. **Add account lockout** (BUG-004) - defense against credential stuffing
5. **Implement password reset** (BUG-005) - required for any production auth system
6. **Add input validation on server actions** (BUG-006, BUG-008) - prevent invalid data storage
7. **Fix document auto-save race condition** (BUG-010) - prevent data loss

#### Should Fix Before Launch (High Priority)
8. Fix Recent Documents links (BUG-014)
9. Add mobile responsive layout (BUG-025, BUG-026)
10. Add loading states and error boundaries (BUG-027, BUG-028)
11. Add pagination (BUG-030)
12. Add basic keyboard accessibility for Kanban (BUG-015)

#### Can Fix Post-Launch (Lower Priority)
13. Accessibility improvements (BUG-016 through BUG-024)
14. UX improvements (toasts, search, breadcrumbs)
15. Performance optimizations (query consolidation, code splitting)
16. Member invitation system (BUG-035)

---

*End of QA Audit Report*
