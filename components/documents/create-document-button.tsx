"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createDocument } from "@/lib/actions/documents";

interface CreateDocumentButtonProps {
  workspaceId: string;
}

export function CreateDocumentButton({
  workspaceId,
}: CreateDocumentButtonProps) {
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = async () => {
    setIsCreating(true);
    try {
      const result = await createDocument(workspaceId, "Untitled");

      if ("documentId" in result) {
        router.push(
          `/workspaces/${workspaceId}/documents/${result.documentId}`
        );
      }
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Button onClick={handleCreate} disabled={isCreating} size="sm">
      <Plus className="h-4 w-4" />
      {isCreating ? "Creating..." : "New Document"}
    </Button>
  );
}
