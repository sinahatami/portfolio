import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const fieldControlClass = cn(
  "border-field-border bg-field text-foreground w-full rounded-[4px] border px-4 text-base",
  "placeholder:text-dim transition-[border-color,box-shadow]",
  "hover:border-field-border-hover focus-visible:border-lamp focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_rgb(255_181_71/0.18),0_0_30px_rgb(255_181_71/0.12)]",
  "aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-60"
);

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input className={cn(fieldControlClass, "h-12", className)} {...props} />
  );
}
