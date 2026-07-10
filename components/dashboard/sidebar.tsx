import Link from "next/link";
import { LayoutDashboard, FolderOpen, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface Workspace {
  id: string;
  name: string;
  type: string;
}

interface SidebarProps {
  workspaces: Workspace[];
  className?: string;
}

export function Sidebar({ workspaces, className }: SidebarProps) {
  return (
    <aside
      className={cn(
        "flex h-full w-64 flex-col border-r bg-card",
        className
      )}
    >
      <div className="flex h-14 items-center border-b px-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">
            O
          </div>
          <span className="text-lg font-semibold">Orbit</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors"
        >
          <LayoutDashboard className="h-4 w-4" />
          Dashboard
        </Link>
        <Link
          href="/workspaces"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors"
        >
          <FolderOpen className="h-4 w-4" />
          Workspaces
        </Link>
      </nav>

      <div className="border-t p-3">
        <div className="mb-2 flex items-center justify-between px-3">
          <span className="text-xs font-semibold uppercase text-muted-foreground">
            Workspaces
          </span>
          <Link
            href="/workspaces"
            className="rounded-sm p-0.5 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="space-y-0.5 max-h-48 overflow-y-auto">
          {workspaces.length === 0 ? (
            <p className="px-3 py-2 text-xs text-muted-foreground">
              No workspaces yet
            </p>
          ) : (
            workspaces.map((workspace) => (
              <Link
                key={workspace.id}
                href={`/workspaces/${workspace.id}`}
                className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-medium bg-muted">
                  {workspace.name.charAt(0).toUpperCase()}
                </span>
                <span className="truncate">{workspace.name}</span>
              </Link>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
