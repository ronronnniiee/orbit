"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import CodeBlock from "@tiptap/extension-code-block";
import { useEffect, useRef, useState, useCallback } from "react";
import { Toolbar } from "./toolbar";
import { updateDocument } from "@/lib/actions/documents";

interface TiptapEditorProps {
  documentId: string;
  initialContent?: string | null;
  initialTitle?: string;
}

export function TiptapEditor({
  documentId,
  initialContent,
  initialTitle,
}: TiptapEditorProps) {
  const [title, setTitle] = useState(initialTitle || "Untitled");
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved">(
    "saved"
  );
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const parsedContent = initialContent ? JSON.parse(initialContent) : undefined;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
      }),
      Placeholder.configure({
        placeholder: "Start writing...",
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      CodeBlock,
    ],
    content: parsedContent,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm max-w-none min-h-[500px] px-4 py-3 focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      setSaveStatus("unsaved");
      debouncedSaveContent(JSON.stringify(editor.getJSON()));
    },
  });

  const debouncedSaveContent = useCallback(
    (content: string) => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(async () => {
        setSaveStatus("saving");
        await updateDocument(documentId, { content });
        setSaveStatus("saved");
      }, 1500);
    },
    [documentId]
  );

  const handleTitleChange = useCallback(
    (newTitle: string) => {
      setTitle(newTitle);
      setSaveStatus("unsaved");

      if (titleTimeoutRef.current) {
        clearTimeout(titleTimeoutRef.current);
      }

      titleTimeoutRef.current = setTimeout(async () => {
        setSaveStatus("saving");
        await updateDocument(documentId, { title: newTitle || "Untitled" });
        setSaveStatus("saved");
      }, 1500);
    },
    [documentId]
  );

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      if (titleTimeoutRef.current) {
        clearTimeout(titleTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col rounded-lg border bg-background">
      <div className="flex items-center justify-between border-b px-4 py-2">
        <input
          type="text"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          className="flex-1 bg-transparent text-lg font-semibold focus:outline-none"
          placeholder="Document title..."
        />
        <span className="ml-4 shrink-0 text-xs text-muted-foreground">
          {saveStatus === "saving" && "Saving..."}
          {saveStatus === "saved" && "Saved"}
          {saveStatus === "unsaved" && "Unsaved changes"}
        </span>
      </div>
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
