import Link from "next/link";
import type { PostSummary } from "@/domain/blog";
import { formatIsoDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

interface PostListProps {
  posts: PostSummary[];
  /** Heading level for the titles: 2 on the index, 3 under another heading. */
  headingLevel?: 2 | 3;
  className?: string;
}

/**
 * Articles as rows, newest first: the date column, then the title, what the
 * piece covers and its topics. The whole row is the link.
 */
export function PostList({
  posts,
  headingLevel = 2,
  className,
}: PostListProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <ol className={cn("border-border border-t", className)}>
      {posts.map((post) => (
        <li key={post.slug} className="border-border border-b">
          <article className="sweep group relative -mx-3 grid gap-x-10 gap-y-2 px-3 py-7 md:grid-cols-[11rem_minmax(0,1fr)] md:py-9">
            <p className="text-[0.9375rem] md:pt-1.5">
              <time
                dateTime={post.date}
                className="tabular text-muted-foreground group-hover:text-lamp-soft transition-colors"
              >
                {formatIsoDate(post.date)}
              </time>
              <span className="text-dim block">
                {post.readingMinutes} min read
              </span>
            </p>
            <div className="max-w-[62ch]">
              <Heading className="type-title text-[1.875rem] leading-[1.1] text-balance md:text-[2.25rem]">
                <Link
                  href={`/blog/${post.slug}`}
                  className="group-hover:text-lamp-soft transition-colors after:absolute after:inset-0"
                >
                  {post.title}
                </Link>
              </Heading>
              <p className="text-muted-foreground mt-3">{post.description}</p>
              {post.tags.length > 0 ? (
                <p className="text-dim mt-3 text-sm">
                  <span className="sr-only">Topics: </span>
                  {post.tags.join(", ")}
                </p>
              ) : null}
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}
