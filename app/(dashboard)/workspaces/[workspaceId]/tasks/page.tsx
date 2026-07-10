import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getTasks } from "@/lib/actions/tasks";
import { getWorkspaceById } from "@/lib/actions/workspace";
import { TasksPageClient } from "./tasks-page-client";

interface TasksPageProps {
  params: Promise<{ workspaceId: string }>;
}

export default async function TasksPage({ params }: TasksPageProps) {
  const { workspaceId } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const workspace = await getWorkspaceById(workspaceId);
  if (!workspace) {
    redirect("/dashboard");
  }

  const tasks = await getTasks(workspaceId);

  const members = workspace.members.map((m) => ({
    id: m.user.id,
    name: m.user.name,
    email: m.user.email,
  }));

  // Serialize dates for client component
  const serializedTasks = tasks.map((t) => ({
    ...t,
    dueDate: t.dueDate ? t.dueDate.toISOString() : null,
    createdAt: t.createdAt.toISOString(),
  }));

  return (
    <TasksPageClient
      workspaceId={workspaceId}
      tasks={serializedTasks}
      members={members}
    />
  );
}
