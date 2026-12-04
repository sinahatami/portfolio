import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

interface ArticleBodyProps {
  markdown: string;
}

/** Markdown set in the site's type: Bodoni headings, night code blocks. */
export function ArticleBody({ markdown }: ArticleBodyProps) {
  return (
    <div
      className={cn(
        "prose prose-lg max-w-none",
        "prose-headings:font-display prose-headings:font-normal prose-headings:tracking-[-0.01em]",
        "prose-h2:mt-16 prose-h2:mb-5 prose-h2:text-[2.25rem] prose-h2:leading-[1.1]",
        "prose-h3:mt-11 prose-h3:text-[1.625rem]",
        "prose-a:decoration-lamp/45 prose-a:decoration-1 prose-a:underline-offset-[0.25em] hover:prose-a:text-lamp-soft",
        "prose-pre:border prose-pre:border-border prose-pre:rounded-md prose-pre:text-[0.875rem] prose-pre:leading-relaxed",
        "prose-code:before:content-none prose-code:after:content-none",
        "[&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:rounded-sm [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:text-[0.875em] [&_:not(pre)>code]:font-normal",
        "prose-li:marker:text-muted-foreground"
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
    </div>
  );
}
