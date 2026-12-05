import type { ReactNode } from "react";
import { Container, TextLink } from "@/components/atoms";
import { CopyButton } from "@/components/molecules";
import { PostList } from "@/components/organisms/post-list";
import type { PostSummary } from "@/domain/blog";
import { formatIsoDate } from "@/lib/dates";

interface ArticleLayoutProps {
  post: PostSummary;
  /** Other articles, listed after this one. */
  others?: PostSummary[];
  children: ReactNode;
}

/**
 * An article on the same grid as the home page rows: a narrow left column
 * for when and what (sticky while reading), the text on the right.
 */
export function ArticleLayout({
  post,
  others = [],
  children,
}: ArticleLayoutProps) {
  return (
    <Container className="pt-14 md:pt-24">
      <article>
        <div className="grid gap-x-10 gap-y-5 md:grid-cols-[11rem_minmax(0,1fr)]">
          <p className="text-[0.9375rem] md:pt-[0.9em]" data-print="hide">
            <TextLink
              href="/blog"
              tone="quiet"
              className="text-muted-foreground"
            >
              All articles
            </TextLink>
          </p>
          <header>
            <h1 className="type-display max-w-[20ch] text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[1] text-balance">
              {post.title}
            </h1>
            <p className="text-muted-foreground mt-6 max-w-[52ch] text-xl leading-8">
              {post.description}
            </p>
          </header>
        </div>

        <div className="border-border mt-12 grid gap-x-10 gap-y-6 border-t pt-7 md:mt-16 md:grid-cols-[11rem_minmax(0,1fr)] md:pt-10">
          <aside className="text-[0.9375rem] md:sticky md:top-24 md:self-start">
            <p>
              <time dateTime={post.date} className="tabular text-lamp-soft">
                {formatIsoDate(post.date)}
              </time>
            </p>
            <p className="text-muted-foreground">
              {post.readingMinutes} min read
            </p>
            {post.tags.length > 0 ? (
              <p className="text-muted-foreground mt-3">
                <span className="sr-only">Topics: </span>
                {post.tags.join(", ")}
              </p>
            ) : null}
            <p className="mt-5" data-print="hide">
              <CopyButton
                value={`/blog/${post.slug}`}
                label="Copy link"
                confirmation="Link to the article copied"
                icon="link"
              />
            </p>
          </aside>
          <div className="max-w-[68ch] min-w-0">{children}</div>
        </div>
      </article>

      {others.length > 0 ? (
        <section
          aria-labelledby="more-writing"
          className="mt-28 md:mt-40"
          data-print="hide"
        >
          <h2
            id="more-writing"
            className="type-display mb-10 text-[clamp(3rem,6.4vw,6rem)] leading-[0.95] md:mb-14"
          >
            More writing
          </h2>
          <PostList posts={others} headingLevel={3} />
        </section>
      ) : null}
    </Container>
  );
}
