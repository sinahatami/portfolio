import type { Profile } from "@/domain/portfolio";
import { cn } from "@/lib/utils";

interface AvailabilityProps {
  availability: Profile["availability"];
  className?: string;
}

/** "Open to new roles", beside a green harbour light. */
export function Availability({ availability, className }: AvailabilityProps) {
  if (!availability.open) return null;
  return (
    <p
      className={cn(
        "text-muted-foreground flex items-center gap-2.5 text-sm whitespace-nowrap",
        className
      )}
    >
      <span aria-hidden className="harbour-light" />
      {availability.label}
    </p>
  );
}
