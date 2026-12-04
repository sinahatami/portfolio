import type { ReactNode } from "react";
import { Container } from "@/components/atoms";
import { cn } from "@/lib/utils";

interface PageSectionProps {
  id: string;
  title: string;
  /** One line that says what the section holds, set opposite the title. */
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Leave the section out of the printed resume. */
  hideInPrint?: boolean;
}

/**
 * Section layout used across the home page: a large Bodoni title, with what
 * the section holds set opposite it on the same baseline, then the content.
 */
export function PageSection({
  id,
  title,
  description,
  children,
  className,
  hideInPrint = false,
}: PageSectionProps) {
  const titleId = `${id}-title`;
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cn("pt-28 md:pt-40", className)}
      {...(hideInPrint ? { "data-print": "hide" } : {})}
    >
      <Container>
        <header className="mb-10 grid items-end gap-x-12 gap-y-4 md:mb-14 md:grid-cols-2">
          <h2
            id={titleId}
            className="type-display text-[clamp(3rem,6.4vw,6rem)] leading-[0.95]"
          >
            {title}
          </h2>
          {description ? (
            <p className="text-muted-foreground max-w-[46ch] text-lg md:justify-self-end md:pb-2">
              {description}
            </p>
          ) : null}
        </header>
        {children}
      </Container>
    </section>
  );
}
