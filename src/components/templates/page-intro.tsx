import type { ReactNode } from "react";
import { Container } from "@/components/atoms";
import { cn } from "@/lib/utils";

interface PageIntroProps {
  title: string;
  description?: ReactNode;
  className?: string;
}

/**
 * The top of a standalone page: one large Bodoni title and what the page
 * holds. Pages follow it with their own content.
 */
export function PageIntro({ title, description, className }: PageIntroProps) {
  return (
    <Container className={cn("pt-14 md:pt-24", className)}>
      <h1 className="type-display -ml-[0.03em] text-[clamp(3.5rem,9vw,7.5rem)] leading-[0.92] text-balance">
        {title}
      </h1>
      {description ? (
        <div className="text-muted-foreground mt-6 max-w-[52ch] text-xl leading-8">
          {description}
        </div>
      ) : null}
    </Container>
  );
}
