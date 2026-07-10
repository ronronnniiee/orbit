"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { KanbanBoard } from "@/components/tasks/kanban-board";
import { TaskListView } from "@/components/tasks/task-list-view";
import { CreateTaskDialog } from "@/components/tasks/create-task-dialog";
import { EditTaskDialog } from "@/components/tasks/edit-task-dialog";
import { TaskData } from "@/components/tasks/task-card";
import { LayoutGrid, List, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface Member {
  id: string;
  name: string | null;
  email: string;
}

interface TasksPageClientProps {
  workspaceId: string;
  tasks: TaskData[];
  members: Member[];
}

export function TasksPageClient({
  workspaceId,
  tasks,
  members,
}: TasksPageClientProps) {
  const [view, setView] = React.useState<"kanban" | "list">("kanban");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTask, setEditTask] = React.useState<TaskData | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 rounded-lg border p-1">
          <button
            onClick={() => setView("kanban")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              view === "kanban"
                ? "bg-background shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <LayoutGrid className="h-4 w-4" />
            Board
          </button>
          <button
            onClick={() => setView("list")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              view === "list"
                ? "bg-background shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <List className="h-4 w-4" />
            List
          </button>
        </div>
        <Button onClick={() => setCreateOpen(true)} size="sm">
          <Plus className="h-4 w-4" />
          New Task
        </Button>
      </div>

      {view === "kanban" ? (
        <KanbanBoard tasks={tasks} onEditTask={setEditTask} />
      ) : (
        <TaskListView tasks={tasks} onEditTask={setEditTask} />
      )}

      <CreateTaskDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        workspaceId={workspaceId}
        members={members}
      />

      <EditTaskDialog
        open={!!editTask}
        onOpenChange={(open) => {
          if (!open) setEditTask(null);
        }}
        task={editTask}
        members={members}
      />
    </div>
  );
}
