"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function verifyWorkspaceAccess(workspaceId: string, userId: string) {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
  });
  return !!membership;
}

export async function createTask(data: {
  workspaceId: string;
  title: string;
  description?: string;
  priority?: string;
  dueDate?: string;
  assigneeId?: string;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "You must be logged in." };
  }

  const hasAccess = await verifyWorkspaceAccess(data.workspaceId, session.user.id);
  if (!hasAccess) {
    return { error: "You do not have access to this workspace." };
  }

  if (!data.title || !data.title.trim()) {
    return { error: "Task title is required." };
  }

  const task = await prisma.task.create({
    data: {
      title: data.title.trim(),
      description: data.description || null,
      priority: data.priority || "MEDIUM",
      status: "TODO",
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      assigneeId: data.assigneeId || null,
      workspaceId: data.workspaceId,
      createdById: session.user.id,
    },
  });

  revalidatePath(`/workspaces/${data.workspaceId}/tasks`);
  revalidatePath(`/workspaces/${data.workspaceId}/calendar`);

  return { taskId: task.id };
}

export async function updateTask(
  taskId: string,
  data: {
    title?: string;
    description?: string;
    status?: string;
    priority?: string;
    dueDate?: string | null;
    assigneeId?: string | null;
  }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "You must be logged in." };
  }

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: { workspaceId: true },
  });

  if (!task) {
    return { error: "Task not found." };
  }

  const hasAccess = await verifyWorkspaceAccess(task.workspaceId, session.user.id);
  if (!hasAccess) {
    return { error: "You do not have access to this task." };
  }

  const updateData: Record<string, unknown> = {};

  if (data.title !== undefined) updateData.title = data.title;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.priority !== undefined) updateData.priority = data.priority;
  if (data.dueDate !== undefined) {
    updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
  }
  if (data.assigneeId !== undefined) {
    updateData.assigneeId = data.assigneeId || null;
  }

  await prisma.task.update({
    where: { id: taskId },
    data: updateData,
  });

  revalidatePath(`/workspaces/${task.workspaceId}/tasks`);
  revalidatePath(`/workspaces/${task.workspaceId}/calendar`);

  return { success: true };
}

export async function updateTaskStatus(taskId: string, status: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "You must be logged in." };
  }

  if (!["TODO", "IN_PROGRESS", "DONE"].includes(status)) {
    return { error: "Invalid status." };
  }

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: { workspaceId: true },
  });

  if (!task) {
    return { error: "Task not found." };
  }

  const hasAccess = await verifyWorkspaceAccess(task.workspaceId, session.user.id);
  if (!hasAccess) {
    return { error: "You do not have access to this task." };
  }

  await prisma.task.update({
    where: { id: taskId },
    data: { status },
  });

  revalidatePath(`/workspaces/${task.workspaceId}/tasks`);
  revalidatePath(`/workspaces/${task.workspaceId}/calendar`);

  return { success: true };
}

export async function deleteTask(taskId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "You must be logged in." };
  }

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: { workspaceId: true },
  });

  if (!task) {
    return { error: "Task not found." };
  }

  const hasAccess = await verifyWorkspaceAccess(task.workspaceId, session.user.id);
  if (!hasAccess) {
    return { error: "You do not have access to this task." };
  }

  await prisma.task.delete({
    where: { id: taskId },
  });

  revalidatePath(`/workspaces/${task.workspaceId}/tasks`);
  revalidatePath(`/workspaces/${task.workspaceId}/calendar`);

  return { success: true };
}

export async function getTasks(workspaceId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return [];
  }

  const hasAccess = await verifyWorkspaceAccess(workspaceId, session.user.id);
  if (!hasAccess) {
    return [];
  }

  const tasks = await prisma.task.findMany({
    where: { workspaceId },
    orderBy: { createdAt: "desc" },
    include: {
      assignee: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return tasks;
}
