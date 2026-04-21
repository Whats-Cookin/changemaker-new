import { cn } from "@/lib/utils";

interface ChatBubbleProps {
  role: "ai" | "user";
  children: React.ReactNode;
  className?: string;
}

export function ChatBubble({ role, children, className }: ChatBubbleProps) {
  return (
    <div
      className={cn(
        "flex",
        role === "user" ? "justify-end" : "justify-start",
        className,
      )}
    >
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          role === "ai"
            ? "rounded-bl-sm bg-muted text-foreground"
            : "rounded-br-sm bg-changemaker text-changemaker-foreground",
        )}
      >
        {children}
      </div>
    </div>
  );
}
