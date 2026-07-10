import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getDocumentById } from "@/lib/actions/documents";
import { TiptapEditor } from "@/components/editor/tiptap-editor";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DocumentEditorPageProps {
  params: Promise<{ workspaceId: string; documentId: string }>;
}

export default async function DocumentEditorPage({
  params,
}: DocumentEditorPageProps) {
  const { workspaceId, documentId } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const document = await getDocumentById(documentId);

  if (!document) {
    redirect(`/workspaces/${workspaceId}/documents`);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/workspaces/${workspaceId}/documents`}>
            <ArrowLeft className="h-4 w-4" />
            Back to Documents
          </Link>
        </Button>
      </div>

      <TiptapEditor
        documentId={document.id}
        initialContent={document.content}
        initialTitle={document.title}
      />
    </div>
  );
}
