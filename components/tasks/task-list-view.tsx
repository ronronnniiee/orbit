"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { TaskData } from "./task-card";
import { ArrowUpDown } from "lucide-react";

interface TaskListViewProps {
  tasks: TaskData[];
  onEditTask: (task: TaskData) => void;
}

type SortField = "title" | "status" | "priority" | "dueDate";
type SortDirection = "asc" | "desc";

function getPriorityColor(priority: string) {
  switch (priority) {
    case "HIGH":
      return "bg-red-100 text-red-700 border-red-200";
    case "MEDIUM":
      return "bg-amber-100 text-amber-700 border-amber-200";
    case "LOW":
      return "bg-green-100 text-green-700 border-green-200";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "TODO":
      return "To Do";
    case "IN_PROGRESS":
      return "In Progress";
    case "DONE":
      return "Done";
    default:
      return status;
  }
}

function getStatusColor(status: string) {
  switch (status) {
    case "TODO":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "IN_PROGRESS":
      return "bg-amber-100 text-amber-700 border-amber-200";
    case "DONE":
      return "bg-green-100 text-green-700 border-green-200";
    default:
      return "";
  }
}

const priorityOrder: Record<string, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };

export function TaskListView({ tasks, onEditTask }: TaskListViewProps) {
  const [sortField, setSortField] = React.useState<SortField>("dueDate");
  const [sortDirection, setSortDirection] = React.useState<SortDirection>("asc");

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  }

  const sortedTasks = React.useMemo(() => {
    return [...tasks].sort((a, b) => {
      const dir = sortDirection === "asc" ? 1 : -1;

      switch (sortField) {
        case "title":
          return dir * a.title.localeCompare(b.title);
        case "status": {
          const statusOrder: Record<string, number> = {
            TODO: 1,
            IN_PROGRESS: 2,
            DONE: 3,
          };
          return dir * ((statusOrder[a.status] || 0) - (statusOrder[b.status] || 0));
        }
        case "priority":
          return (
            dir *
            ((priorityOrder[a.priority] || 0) - (priorityOrder[b.priority] || 0))
          );
        case "dueDate": {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return (
            dir *
            (new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
          );
        }
        default:
          return 0;
      }
    });
  }, [tasks, sortField, sortDirection]);

  const SortButton = ({
    field,
    children,
  }: {
    field: SortField;
    children: React.ReactNode;
  }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
    >
      {children}
      <ArrowUpDown className="h-3 w-3" />
    </button>
  );

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No tasks yet. Create your first task to get started.</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <div className="grid grid-cols-[1fr_100px_90px_100px_120px] gap-2 px-4 py-2 border-b bg-muted/50 text-xs">
        <SortButton field="title">Title</SortButton>
        <SortButton field="status">Status</SortButton>
        <SortButton field="priority">Priority</SortButton>
        <SortButton field="dueDate">Due Date</SortButton>
        <span className="text-xs font-medium text-muted-foreground">
          Assignee
        </span>
      </div>
      <div className="divide-y">
        {sortedTasks.map((task) => (
          <div
            key={task.id}
            onClick={() => onEditTask(task)}
            className="grid grid-cols-[1fr_100px_90px_100px_120px] gap-2 px-4 py-2.5 hover:bg-muted/30 cursor-pointer transition-colors items-center"
          >
            <span className="text-sm font-medium truncate">{task.title}</span>
            <Badge
              className={cn("text-[10px] px-1.5 py-0 w-fit", getStatusColor(task.status))}
            >
              {getStatusLabel(task.status)}
            </Badge>
            <Badge
              className={cn(
                "text-[10px] px-1.5 py-0 w-fit",
                getPriorityColor(task.priority)
              )}
            >
              {task.priority.charAt(0) + task.priority.slice(1).toLowerCase()}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {task.dueDate
                ? format(new Date(task.dueDate), "MMM d, yyyy")
                : "-"}
            </span>
            <span className="text-xs text-muted-foreground truncate">
              {task.assignee
                ? task.assignee.name || task.assignee.email
                : "Unassigned"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
