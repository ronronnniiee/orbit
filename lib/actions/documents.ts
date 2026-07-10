"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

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

export async function createDocument(workspaceId: string, title: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "You must be logged in." };
  }

  const hasAccess = await verifyWorkspaceAccess(workspaceId, session.user.id);
  if (!hasAccess) {
    return { error: "You do not have access to this workspace." };
  }

  const document = await prisma.document.create({
    data: {
      title: title || "Untitled",
      workspaceId,
      createdById: session.user.id,
    },
  });

  revalidatePath(`/workspaces/${workspaceId}/documents`);

  return { documentId: document.id };
}

export async function updateDocument(
  documentId: string,
  data: { title?: string; content?: string }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "You must be logged in." };
  }

  const document = await prisma.document.findUnique({
    where: { id: documentId },
    select: { workspaceId: true },
  });

  if (!document) {
    return { error: "Document not found." };
  }

  const hasAccess = await verifyWorkspaceAccess(
    document.workspaceId,
    session.user.id
  );
  if (!hasAccess) {
    return { error: "You do not have access to this document." };
  }

  await prisma.document.update({
    where: { id: documentId },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.content !== undefined && { content: data.content }),
    },
  });

  revalidatePath(`/workspaces/${document.workspaceId}/documents`);

  return { success: true };
}

export async function deleteDocument(documentId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "You must be logged in." };
  }

  const document = await prisma.document.findUnique({
    where: { id: documentId },
    select: { workspaceId: true },
  });

  if (!document) {
    return { error: "Document not found." };
  }

  const hasAccess = await verifyWorkspaceAccess(
    document.workspaceId,
    session.user.id
  );
  if (!hasAccess) {
    return { error: "You do not have access to this document." };
  }

  await prisma.document.delete({
    where: { id: documentId },
  });

  revalidatePath(`/workspaces/${document.workspaceId}/documents`);
  redirect(`/workspaces/${document.workspaceId}/documents`);
}

export async function getDocuments(workspaceId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return [];
  }

  const hasAccess = await verifyWorkspaceAccess(workspaceId, session.user.id);
  if (!hasAccess) {
    return [];
  }

  const documents = await prisma.document.findMany({
    where: { workspaceId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      content: true,
      updatedAt: true,
      createdAt: true,
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return documents;
}

export async function getDocumentById(documentId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const document = await prisma.document.findUnique({
    where: { id: documentId },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!document) {
    return null;
  }

  const hasAccess = await verifyWorkspaceAccess(
    document.workspaceId,
    session.user.id
  );
  if (!hasAccess) {
    return null;
  }

  return document;
}
