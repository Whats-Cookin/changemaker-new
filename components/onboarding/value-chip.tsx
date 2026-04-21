import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ValueChipProps {
  label: string;
  className?: string;
}

export function ValueChip({ label, className }: ValueChipProps) {
  return (
    <Badge
      className={cn(
        "bg-changemaker text-changemaker-foreground hover:bg-changemaker/90 rounded-full px-3 py-1 text-sm font-medium",
        className,
      )}
    >
      {label}
    </Badge>
  );
}
