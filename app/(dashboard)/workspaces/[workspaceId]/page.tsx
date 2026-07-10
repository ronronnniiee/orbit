import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, CheckSquare, Users } from "lucide-react";

interface WorkspacePageProps {
  params: Promise<{ workspaceId: string }>;
}

export default async function WorkspacePage({ params }: WorkspacePageProps) {
  const { workspaceId } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  // Verify workspace membership before allowing access
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId: session.user.id,
      },
    },
  });

  if (!membership) {
    redirect("/dashboard");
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
        take: 5,
      },
      documents: {
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: {
          id: true,
          title: true,
          updatedAt: true,
        },
      },
      tasks: {
        where: { status: { not: "DONE" } },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          title: true,
          status: true,
          priority: true,
          dueDate: true,
        },
      },
    },
  });

  if (!workspace) {
    redirect("/dashboard");
  }

  const taskStats = await prisma.task.groupBy({
    by: ["status"],
    where: { workspaceId },
    _count: { id: true },
  });

  const todoCount =
    taskStats.find((s) => s.status === "TODO")?._count.id ?? 0;
  const inProgressCount =
    taskStats.find((s) => s.status === "IN_PROGRESS")?._count.id ?? 0;
  const doneCount =
    taskStats.find((s) => s.status === "DONE")?._count.id ?? 0;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Documents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {workspace._count.documents}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Tasks</CardTitle>
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{workspace._count.tasks}</div>
            <p className="text-xs text-muted-foreground">
              {todoCount} to do, {inProgressCount} in progress, {doneCount} done
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {workspace._count.members}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Documents */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Documents</CardTitle>
            <CardDescription>
              Latest documents in this workspace
            </CardDescription>
          </CardHeader>
          <CardContent>
            {workspace.documents.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No documents yet
              </p>
            ) : (
              <div className="space-y-3">
                {workspace.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center gap-3"
                  >
                    <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-sm truncate">{doc.title}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Active Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Active Tasks</CardTitle>
            <CardDescription>Tasks that need attention</CardDescription>
          </CardHeader>
          <CardContent>
            {workspace.tasks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No active tasks
              </p>
            ) : (
              <div className="space-y-3">
                {workspace.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CheckSquare className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="text-sm truncate">{task.title}</span>
                    </div>
                    <Badge
                      variant={
                        task.priority === "HIGH"
                          ? "destructive"
                          : task.priority === "MEDIUM"
                          ? "default"
                          : "secondary"
                      }
                      className="text-xs shrink-0"
                    >
                      {task.priority.toLowerCase()}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Members */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Members</CardTitle>
          <CardDescription>People in this workspace</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {workspace.members.map((member) => (
              <div
                key={member.user.id}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-medium">
                    {member.user.name
                      ? member.user.name.charAt(0).toUpperCase()
                      : member.user.email.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      {member.user.name || member.user.email}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {member.user.email}
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs capitalize">
                  {member.role.toLowerCase()}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
