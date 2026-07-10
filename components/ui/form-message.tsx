import { cn } from "@/lib/utils";

interface FormMessageProps {
  message?: string;
  type?: "error" | "success";
  className?: string;
}

export function FormMessage({ message, type = "error", className }: FormMessageProps) {
  if (!message) return null;

  return (
    <p
      className={cn(
        "text-sm font-medium",
        type === "error" && "text-destructive",
        type === "success" && "text-green-600",
        className
      )}
    >
      {message}
    </p>
  );
}
