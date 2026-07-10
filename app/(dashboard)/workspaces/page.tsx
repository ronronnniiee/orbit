import { getWorkspaces } from "@/lib/actions/workspace";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreateWorkspaceDialog } from "@/components/workspace/create-workspace-dialog";
import { Users, FileText, CheckSquare } from "lucide-react";
import Link from "next/link";

export default async function WorkspacesPage() {
  const workspaces = await getWorkspaces();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Workspaces</h1>
          <p className="text-muted-foreground">
            Manage your workspaces and organize your work.
          </p>
        </div>
        <CreateWorkspaceDialog />
      </div>

      {workspaces.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-muted p-4 mb-4">
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-1">No workspaces yet</h3>
            <p className="text-sm text-muted-foreground text-center max-w-sm">
              Create your first workspace to start organizing your documents and
              tasks.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((workspace) => (
            <Link key={workspace.id} href={`/workspaces/${workspace.id}`}>
              <Card className="transition-all hover:border-primary/50 hover:shadow-md h-full">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">
                      {workspace.name}
                    </CardTitle>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {workspace.type.toLowerCase()}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs capitalize">
                    {workspace.role.toLowerCase()} member
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {workspace._count.members}{" "}
                      {workspace._count.members === 1 ? "member" : "members"}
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
    </div>
  );
}
