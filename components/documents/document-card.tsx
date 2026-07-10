"use client";

import Link from "next/link";
import { FileText, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { deleteDocument } from "@/lib/actions/documents";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface DocumentCardProps {
  document: {
    id: string;
    title: string;
    content: string | null;
    updatedAt: Date;
    createdBy: {
      name: string | null;
      email: string;
    };
  };
  workspaceId: string;
}

function getExcerpt(content: string | null): string {
  if (!content) return "Empty document";

  try {
    const parsed = JSON.parse(content);
    const texts: string[] = [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function extractText(node: any) {
      if (node.text) {
        texts.push(node.text);
      }
      if (node.content && Array.isArray(node.content)) {
        node.content.forEach(extractText);
      }
    }

    extractText(parsed);
    const fullText = texts.join(" ");
    return fullText.length > 120 ? fullText.slice(0, 120) + "..." : fullText || "Empty document";
  } catch {
    return "Empty document";
  }
}

export function DocumentCard({ document, workspaceId }: DocumentCardProps) {
  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!confirm("Are you sure you want to delete this document?")) {
      return;
    }

    await deleteDocument(document.id);
  };

  return (
    <Link href={`/workspaces/${workspaceId}/documents/${document.id}`}>
      <Card className="transition-colors hover:bg-accent/50 cursor-pointer group">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
            <CardTitle className="text-sm font-medium truncate">
              {document.title}
            </CardTitle>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
            onClick={handleDelete}
          >
            <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
          </Button>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground line-clamp-2">
            {getExcerpt(document.content)}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Updated {formatDistanceToNow(new Date(document.updatedAt), { addSuffix: true })}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
