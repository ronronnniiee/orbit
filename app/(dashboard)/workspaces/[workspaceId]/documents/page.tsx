import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getDocuments } from "@/lib/actions/documents";
import { DocumentCard } from "@/components/documents/document-card";
import { CreateDocumentButton } from "@/components/documents/create-document-button";
import { FileText } from "lucide-react";

interface DocumentsPageProps {
  params: Promise<{ workspaceId: string }>;
}

export default async function DocumentsPage({ params }: DocumentsPageProps) {
  const { workspaceId } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const documents = await getDocuments(workspaceId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Documents</h2>
          <p className="text-sm text-muted-foreground">
            Create and manage documents in this workspace.
          </p>
        </div>
        <CreateDocumentButton workspaceId={workspaceId} />
      </div>

      {documents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12">
          <FileText className="h-10 w-10 text-muted-foreground" />
          <h3 className="mt-4 text-sm font-medium">No documents yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first document to get started.
          </p>
          <div className="mt-4">
            <CreateDocumentButton workspaceId={workspaceId} />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <DocumentCard
              key={doc.id}
              document={doc}
              workspaceId={workspaceId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
