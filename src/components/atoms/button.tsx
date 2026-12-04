import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium tracking-[0.01em] whitespace-nowrap",
    "transition-[background-color,border-color,color,box-shadow] duration-200 disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        // Lamp light: the one solid button on a screen.
        primary:
          "bg-primary text-primary-foreground hover:bg-[#ffc266] hover:shadow-[0_0_32px_2px_rgb(255_181_71/0.45)] active:bg-[#f0a536]",
        secondary:
          "border border-lamp/45 bg-transparent text-lamp-soft hover:border-lamp hover:bg-lamp/10",
        ghost:
          "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-10 px-5 text-[0.9375rem]",
        lg: "h-12 px-6 text-base",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface ButtonProps
  extends ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  /** Render the child element (e.g. a link) with button styling. */
  asChild?: boolean;
}

/** Polymorphic via `asChild` (Radix Slot): a link can look like a button. */
export function Button({
  className,
  variant,
  size,
  asChild = false,
  type,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
      className={cn(buttonVariants({ variant, size }), className)}
      {...(asChild ? {} : { type: type ?? "button" })}
      {...props}
    />
  );
}
