"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getRecentDocuments() {
  const session = await auth();

  if (!session?.user?.id) {
    return [];
  }

  // Get all workspace IDs the user is a member of
  const memberships = await prisma.workspaceMember.findMany({
    where: { userId: session.user.id },
    select: { workspaceId: true },
  });

  const workspaceIds = memberships.map((m) => m.workspaceId);

  if (workspaceIds.length === 0) {
    return [];
  }

  const documents = await prisma.document.findMany({
    where: {
      workspaceId: { in: workspaceIds },
    },
    include: {
      workspace: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
    take: 5,
  });

  return documents;
}

export async function getUpcomingTasks() {
  const session = await auth();

  if (!session?.user?.id) {
    return [];
  }

  // Get all workspace IDs the user is a member of
  const memberships = await prisma.workspaceMember.findMany({
    where: { userId: session.user.id },
    select: { workspaceId: true },
  });

  const workspaceIds = memberships.map((m) => m.workspaceId);

  if (workspaceIds.length === 0) {
    return [];
  }

  const now = new Date();
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);

  const tasks = await prisma.task.findMany({
    where: {
      workspaceId: { in: workspaceIds },
      dueDate: {
        gte: now,
        lte: nextWeek,
      },
      status: { not: "DONE" },
    },
    include: {
      workspace: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      dueDate: "asc",
    },
    take: 10,
  });

  return tasks;
}
