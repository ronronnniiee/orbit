"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export interface WorkspaceState {
  error?: string;
  success?: string;
}

export async function createWorkspace(
  _prevState: WorkspaceState,
  formData: FormData
): Promise<WorkspaceState> {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "You must be logged in to create a workspace." };
  }

  const name = formData.get("name") as string;
  const type = formData.get("type") as string;

  if (!name || !name.trim()) {
    return { error: "Workspace name is required." };
  }

  if (!type || !["PERSONAL", "GROUP", "ORGANIZATION"].includes(type)) {
    return { error: "Please select a valid workspace type." };
  }

  try {
    await prisma.workspace.create({
      data: {
        name: name.trim(),
        type,
        createdById: session.user.id,
        members: {
          create: {
            userId: session.user.id,
            role: "ADMIN",
          },
        },
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/workspaces");

    return { success: "Workspace created successfully." };
  } catch {
    return { error: "Failed to create workspace. Please try again." };
  }
}

export async function getWorkspaces() {
  const session = await auth();

  if (!session?.user?.id) {
    return [];
  }

  const memberships = await prisma.workspaceMember.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      workspace: {
        include: {
          _count: {
            select: {
              members: true,
              documents: true,
              tasks: true,
            },
          },
        },
      },
    },
    orderBy: {
      workspace: {
        createdAt: "desc",
      },
    },
  });

  return memberships.map((m) => ({
    ...m.workspace,
    role: m.role,
  }));
}

export async function getWorkspaceById(workspaceId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  // Verify membership
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId: session.user.id,
      },
    },
  });

  if (!membership) {
    return null;
  }

  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    include: {
      _count: {
        select: {
          members: true,
          documents: true,
          tasks: true,
        },
      },
      members: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  if (!workspace) {
    return null;
  }

  return {
    ...workspace,
    role: membership.role,
  };
}
