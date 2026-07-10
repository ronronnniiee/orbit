"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarDays, GripVertical } from "lucide-react";

export interface TaskData {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  assigneeId: string | null;
  createdById: string;
  workspaceId: string;
  createdAt: string;
  assignee: {
    id: string;
    name: string | null;
    email: string;
  } | null;
  createdBy: {
    id: string;
    name: string | null;
    email: string;
  };
}

interface TaskCardProps {
  task: TaskData;
  onEdit?: (task: TaskData) => void;
  onDragStart?: (e: React.DragEvent, task: TaskData) => void;
}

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

function getPriorityLabel(priority: string) {
  switch (priority) {
    case "HIGH":
      return "High";
    case "MEDIUM":
      return "Medium";
    case "LOW":
      return "Low";
    default:
      return priority;
  }
}

export function TaskCard({ task, onEdit, onDragStart }: TaskCardProps) {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart?.(e, task)}
      onClick={() => onEdit?.(task)}
      className="group cursor-pointer rounded-lg border bg-card p-3 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-start gap-2">
        <GripVertical className="h-4 w-4 mt-0.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0 cursor-grab" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium leading-tight truncate">
            {task.title}
          </p>
          {task.description && (
            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
              {task.description}
            </p>
          )}
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <Badge
              className={cn(
                "text-[10px] px-1.5 py-0",
                getPriorityColor(task.priority)
              )}
            >
              {getPriorityLabel(task.priority)}
            </Badge>
            {task.dueDate && (
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <CalendarDays className="h-3 w-3" />
                {format(new Date(task.dueDate), "MMM d")}
              </span>
            )}
            {task.assignee && (
              <span className="text-[10px] text-muted-foreground ml-auto truncate max-w-[80px]">
                {task.assignee.name || task.assignee.email}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
