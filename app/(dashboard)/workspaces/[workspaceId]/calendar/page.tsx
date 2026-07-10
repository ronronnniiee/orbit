import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getTasks } from "@/lib/actions/tasks";
import { getWorkspaceById } from "@/lib/actions/workspace";
import { CalendarPageClient } from "./calendar-page-client";

interface CalendarPageProps {
  params: Promise<{ workspaceId: string }>;
}

export default async function CalendarPage({ params }: CalendarPageProps) {
  const { workspaceId } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const workspace = await getWorkspaceById(workspaceId);
  if (!workspace) {
    redirect("/dashboard");
  }

  const allTasks = await getTasks(workspaceId);

  // Filter only tasks with due dates for the calendar view
  const tasksWithDueDate = allTasks
    .filter((t) => t.dueDate !== null)
    .map((t) => ({
      id: t.id,
      title: t.title,
      priority: t.priority,
      dueDate: t.dueDate!.toISOString(),
      status: t.status,
    }));

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Calendar</h2>
      <CalendarPageClient tasks={tasksWithDueDate} />
    </div>
  );
}
