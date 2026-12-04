import { TextLink } from "@/components/atoms";
import { ExpandableText } from "@/components/molecules";
import type { Recommendation } from "@/domain/portfolio";

interface RecommendationListProps {
  recommendations: Recommendation[];
}

/**
 * The letters' key lines, set large in Bodoni italic with the writer beside
 * them, and the full letter on demand.
 */
export function RecommendationList({
  recommendations,
}: RecommendationListProps) {
  return (
    <ul className="border-border border-t">
      {recommendations.map((item) => (
        <li
          key={item.id}
          id={`reference-${item.id}`}
          className="target:animate-mark border-border -mx-3 rounded-md border-b px-3 py-10 md:py-12"
        >
          <figure className="grid gap-x-16 gap-y-5 md:grid-cols-[minmax(0,1fr)_17rem]">
            <div>
              <blockquote className="type-quote max-w-[34ch] text-[clamp(1.625rem,2.8vw,2.5rem)] leading-[1.22] text-balance">
                <p className="-indent-[0.42em]">“{item.highlight}”</p>
              </blockquote>
              <div className="mt-6 flex flex-wrap items-start gap-x-6 gap-y-2 text-sm">
                <ExpandableText
                  text={item.letter}
                  expandLabel="Read the letter"
                  collapseLabel="Hide the letter"
                  className="max-w-[62ch]"
                />
                {item.letterUrl ? (
                  <TextLink
                    href={item.letterUrl}
                    aria-label={`Letter from ${item.author} as PDF`}
                    className="text-sm"
                  >
                    PDF
                  </TextLink>
                ) : null}
              </div>
            </div>
            <figcaption className="text-[0.9375rem] md:order-first md:col-start-2 md:row-start-1 md:pt-3">
              <span className="block text-lg">
                {item.authorUrl ? (
                  <TextLink
                    href={item.authorUrl}
                    tone="quiet"
                    showExternalIcon={false}
                  >
                    {item.author}
                  </TextLink>
                ) : (
                  item.author
                )}
              </span>
              <span className="text-muted-foreground">
                {item.role},{" "}
                {item.organizationUrl ? (
                  <TextLink
                    href={item.organizationUrl}
                    tone="quiet"
                    showExternalIcon={false}
                    className="text-muted-foreground"
                  >
                    {item.organization}
                  </TextLink>
                ) : (
                  item.organization
                )}
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
