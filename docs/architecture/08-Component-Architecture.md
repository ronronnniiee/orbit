# Component Architecture

## Organization Principles

Components are organized by **domain** (what feature they belong to), not by type:

```
components/
├── ui/          # Generic, reusable UI primitives (shadcn/ui)
├── dashboard/   # Dashboard-specific layout components
├── workspace/   # Workspace management components
├── documents/   # Document listing components
├── editor/      # Rich text editor components
├── tasks/       # Task management components
└── calendar/    # Calendar view components
```

## Server vs Client Components

### Server Components (No "use client" directive)

These render on the server and ship zero JavaScript to the browser:

| Component | Location | Purpose |
|---|---|---|
| All `page.tsx` files | `app/` | Fetch data, render pages |
| All `layout.tsx` files | `app/` | Wrap pages with shared UI |
| `document-card.tsx` | `components/documents/` | Display document metadata |
| `task-card.tsx` | `components/tasks/` | Display task metadata |

### Client Components (Has "use client" directive)

These ship JavaScript and can use interactivity:

| Component | Location | Why Client? |
|---|---|---|
| `tiptap-editor.tsx` | `components/editor/` | Rich text editing requires browser APIs |
| `toolbar.tsx` | `components/editor/` | Click handlers for formatting |
| `kanban-board.tsx` | `components/tasks/` | Drag-and-drop interaction |
| `create-task-dialog.tsx` | `components/tasks/` | Dialog state, form handling |
| `edit-task-dialog.tsx` | `components/tasks/` | Dialog state, form handling |
| `task-list-view.tsx` | `components/tasks/` | Interactive list with actions |
| `create-workspace-dialog.tsx` | `components/workspace/` | Dialog state, form handling |
| `create-document-button.tsx` | `components/documents/` | Click handler, loading state |
| `sidebar.tsx` | `components/dashboard/` | Navigation state, active route |
| `header.tsx` | `components/dashboard/` | User menu interaction |
| `month-view.tsx` | `components/calendar/` | Date selection state |
| `day-tasks-panel.tsx` | `components/calendar/` | Selected day state |

## The shadcn/ui Pattern

### What It Is

shadcn/ui is NOT a component library you install from npm. Instead:

1. You run `npx shadcn@latest add button`
2. It copies the component source code into `components/ui/button.tsx`
3. You own the code and can modify it freely

### How It Works

Each shadcn/ui component:
- Is built on **Radix UI** primitives (accessible, keyboard-navigable, ARIA-compliant)
- Is styled with **Tailwind CSS** classes
- Uses **class-variance-authority (CVA)** for variants

Example (`components/ui/button.tsx`):

```typescript
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent",
        ghost: "hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export function Button({ className, variant, size, ...props }) {
  return <button className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
```

### Usage in Feature Components

```typescript
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
```

## The `cn()` Utility

```typescript
// lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

**What it does:**
1. `clsx` -- Conditionally joins class names: `clsx("base", isActive && "active")`
2. `twMerge` -- Resolves Tailwind conflicts: `twMerge("p-4 p-2")` becomes `"p-2"`

**Used everywhere** for composing classes:
```typescript
<div className={cn("p-4 rounded-lg", isSelected && "ring-2 ring-primary")}>
```

## Key Component Patterns

### Debounced Auto-Save (Document Editor)

```typescript
// components/editor/tiptap-editor.tsx (simplified)
"use client";

export function TiptapEditor({ document }) {
  const pendingContentRef = useRef(null);
  const timeoutRef = useRef(null);

  const handleUpdate = ({ editor }) => {
    // Store pending content
    pendingContentRef.current = editor.getJSON();

    // Debounce: wait 1500ms after last edit before saving
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      saveDocument(pendingContentRef.current);
      pendingContentRef.current = null;
    }, 1500);
  };

  // Flush on unmount (navigation away)
  useEffect(() => {
    return () => {
      if (pendingContentRef.current) {
        saveDocument(pendingContentRef.current);
      }
    };
  }, []);

  // Warn on browser close with unsaved changes
  useEffect(() => {
    const handler = (e) => {
      if (pendingContentRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);
}
```

### Optimistic UI (Kanban Board)

```typescript
// components/tasks/kanban-board.tsx (simplified)
"use client";

export function KanbanBoard({ tasks }) {
  const [localTasks, setLocalTasks] = useState(tasks);

  const handleDrop = async (taskId, newStatus) => {
    // OPTIMISTIC: Move card immediately in local state
    const previousTasks = [...localTasks];
    setLocalTasks(tasks =>
      tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
    );

    // Call server action in background
    const result = await updateTaskStatus(taskId, newStatus);

    // REVERT on error
    if (result?.error) {
      setLocalTasks(previousTasks);
    }
  };
}
```

---

Back to [[00-Index]]
