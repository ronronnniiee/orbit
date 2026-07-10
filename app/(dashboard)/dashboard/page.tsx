import { auth } from "@/auth";
import { getWorkspaces } from "@/lib/actions/workspace";
import { getRecentDocuments, getUpcomingTasks } from "@/lib/actions/dashboard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, CheckSquare, FolderOpen, Users } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default async function DashboardPage() {
  const session = await auth();
  const workspaces = await getWorkspaces();
  const recentDocuments = await getRecentDocuments();
  const upcomingTasks = await getUpcomingTasks();

  const firstName = session?.user?.name?.split(" ")[0] || "there";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {firstName}
        </h1>
        <p className="text-muted-foreground">
          Here is an overview of your workspaces, documents, and tasks.
        </p>
      </div>

      {/* Workspaces Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Your Workspaces</h2>
          <Link
            href="/workspaces"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            View all
          </Link>
        </div>
        {workspaces.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-10">
              <FolderOpen className="h-10 w-10 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                No workspaces yet. Create one to get started.
              </p>
              <Link
                href="/workspaces"
                className="mt-3 text-sm font-medium text-primary hover:underline"
              >
                Create a workspace
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workspaces.slice(0, 6).map((workspace) => (
              <Link
                key={workspace.id}
                href={`/workspaces/${workspace.id}`}
              >
                <Card className="transition-colors hover:border-primary/50">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">
                        {workspace.name}
                      </CardTitle>
                      <Badge variant="secondary" className="text-xs">
                        {workspace.type.toLowerCase()}
                      </Badge>
                    </div>
                    <CardDescription className="text-xs">
                      {workspace.role} member
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {workspace._count.members}
                      </span>
                      <span className="flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        {workspace._count.documents}
                      </span>
                      <span className="flex items-center gap-1">
                        <CheckSquare className="h-3 w-3" />
                        {workspace._count.tasks}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Recent Documents Section */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Recent Documents</h2>
        {recentDocuments.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-10">
              <FileText className="h-10 w-10 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                No documents yet. Create one in a workspace to get started.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {recentDocuments.map((doc) => (
              <Link
                key={doc.id}
                href={`/workspaces/${doc.workspaceId}`}
              >
                <Card className="transition-colors hover:border-primary/50">
                  <CardContent className="flex items-center justify-between py-3 px-4">
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{doc.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {doc.workspace.name}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(doc.updatedAt), "MMM d, yyyy")}
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Tasks Section */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Upcoming Tasks</h2>
        {upcomingTasks.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-10">
              <CheckSquare className="h-10 w-10 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                No upcoming tasks in the next 7 days.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {upcomingTasks.map((task) => (
              <Link
                key={task.id}
                href={`/workspaces/${task.workspaceId}`}
              >
                <Card className="transition-colors hover:border-primary/50">
                  <CardContent className="flex items-center justify-between py-3 px-4">
                    <div className="flex items-center gap-3">
                      <CheckSquare className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{task.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {task.workspace.name}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          task.priority === "HIGH"
                            ? "destructive"
                            : task.priority === "MEDIUM"
                            ? "default"
                            : "secondary"
                        }
                        className="text-xs"
                      >
                        {task.priority.toLowerCase()}
                      </Badge>
                      {task.dueDate && (
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(task.dueDate), "MMM d")}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
