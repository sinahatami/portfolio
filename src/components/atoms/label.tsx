import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn("text-muted-foreground text-[0.9375rem]", className)}
      {...props}
    />
  );
}
