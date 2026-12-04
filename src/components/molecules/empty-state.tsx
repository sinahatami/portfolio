import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  description: ReactNode;
  action?: ReactNode;
  className?: string;
}

/** Stands in for an empty list: the list's opening rule, then what to do. */
export function EmptyState({
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("border-border border-t pt-6 pb-2", className)}>
      <p className="type-title text-foreground text-2xl">{title}</p>
      <div className="text-muted-foreground mt-1 max-w-prose">
        {description}
      </div>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
