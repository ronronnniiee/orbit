"use client";

import * as React from "react";
import { TaskCard, TaskData } from "./task-card";
import { updateTaskStatus } from "@/lib/actions/tasks";
import { cn } from "@/lib/utils";

interface KanbanBoardProps {
  tasks: TaskData[];
  onEditTask: (task: TaskData) => void;
}

const columns = [
  { id: "TODO", label: "To Do", color: "border-t-blue-500" },
  { id: "IN_PROGRESS", label: "In Progress", color: "border-t-amber-500" },
  { id: "DONE", label: "Done", color: "border-t-green-500" },
];

export function KanbanBoard({ tasks, onEditTask }: KanbanBoardProps) {
  const [dragOverColumn, setDragOverColumn] = React.useState<string | null>(
    null
  );
  const [localTasks, setLocalTasks] = React.useState<TaskData[]>(tasks);

  // Keep local tasks in sync when server-provided tasks change
  React.useEffect(() => {
    setLocalTasks(tasks);
  }, [tasks]);

  function handleDragStart(e: React.DragEvent, task: TaskData) {
    e.dataTransfer.setData("text/plain", task.id);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDragOver(e: React.DragEvent, columnId: string) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverColumn(columnId);
  }

  function handleDragLeave() {
    setDragOverColumn(null);
  }

  async function handleDrop(e: React.DragEvent, newStatus: string) {
    e.preventDefault();
    setDragOverColumn(null);

    const taskId = e.dataTransfer.getData("text/plain");
    if (!taskId) return;

    const task = localTasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    // Optimistic update: move the task to the new column immediately
    const previousTasks = localTasks;
    setLocalTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );

    // Perform the server update; revert on error
    const result = await updateTaskStatus(taskId, newStatus);
    if (result && "error" in result) {
      setLocalTasks(previousTasks);
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {columns.map((column) => {
        const columnTasks = localTasks.filter((t) => t.status === column.id);

        return (
          <div
            key={column.id}
            onDragOver={(e) => handleDragOver(e, column.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, column.id)}
            className={cn(
              "rounded-lg border border-t-4 bg-muted/30 p-3 min-h-[200px] transition-colors",
              column.color,
              dragOverColumn === column.id && "bg-muted/60"
            )}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">{column.label}</h3>
              <span className="text-xs text-muted-foreground bg-muted rounded-full px-2 py-0.5">
                {columnTasks.length}
              </span>
            </div>
            <div className="space-y-2">
              {columnTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={onEditTask}
                  onDragStart={handleDragStart}
                />
              ))}
              {columnTasks.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-8">
                  No tasks
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
