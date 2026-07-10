"use client";

import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CalendarTask } from "./month-view";

interface DayTasksPanelProps {
  selectedDate: Date | null;
  tasks: CalendarTask[];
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

export function DayTasksPanel({ selectedDate, tasks }: DayTasksPanelProps) {
  if (!selectedDate) {
    return (
      <div className="rounded-lg border p-4">
        <p className="text-sm text-muted-foreground text-center">
          Select a date to view tasks.
        </p>
      </div>
    );
  }

  const dayTasks = tasks.filter((task) => {
    const taskDate = new Date(task.dueDate);
    return (
      taskDate.getFullYear() === selectedDate.getFullYear() &&
      taskDate.getMonth() === selectedDate.getMonth() &&
      taskDate.getDate() === selectedDate.getDate()
    );
  });

  return (
    <div className="rounded-lg border p-4">
      <h3 className="text-sm font-semibold mb-3">
        Tasks for {format(selectedDate, "MMMM d, yyyy")}
      </h3>
      {dayTasks.length === 0 ? (
        <p className="text-sm text-muted-foreground">No tasks due on this date.</p>
      ) : (
        <div className="space-y-2">
          {dayTasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between rounded-md border p-2.5"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{task.title}</p>
                <p className="text-xs text-muted-foreground">
                  {getStatusLabel(task.status)}
                </p>
              </div>
              <Badge
                className={cn(
                  "text-[10px] px-1.5 py-0 ml-2 shrink-0",
                  getPriorityColor(task.priority)
                )}
              >
                {task.priority.charAt(0) + task.priority.slice(1).toLowerCase()}
              </Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
