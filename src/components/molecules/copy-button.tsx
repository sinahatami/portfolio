"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Button, Icon, type IconName } from "@/components/atoms";
import { cn } from "@/lib/utils";
import { Tooltip } from "./tooltip";

interface CopyButtonProps {
  /**
   * The text to copy. A path such as "/blog/a-post" is copied as a full link
   * to this site, so server components can pass it without knowing the host.
   */
  value: string;
  /** What pressing it does, such as "Copy link"; the name of an icon button. */
  label: string;
  /** Shown once copied, such as "Link copied". */
  confirmation: string;
  icon?: IconName;
  /** A round lamp-ringed icon button, or a quiet line of text with an icon. */
  appearance?: "icon" | "text";
  className?: string;
}

/**
 * Copies to the clipboard and says so: the icon turns into a tick for two
 * seconds and a toast confirms it. If the browser refuses, the toast shows
 * the text so it can be copied by hand.
 */
export function CopyButton({
  value,
  label,
  confirmation,
  icon = "copy",
  appearance = "text",
  className,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = () => {
    const text = value.startsWith("/")
      ? new URL(value, window.location.origin).href
      : value;
    // The clipboard API is missing outside secure pages, so a failure to
    // reach it lands in the same catch as a refusal.
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(text))
      .then(() => {
        setCopied(true);
        toast.success(confirmation, { autoClose: 2000 });
      })
      .catch(() => toast.error(`Copy failed. Here it is to copy: ${text}`));
  };

  const glyph = <Icon name={copied ? "check" : icon} />;

  if (appearance === "icon") {
    return (
      <Tooltip content={copied ? "Copied" : label}>
        <Button
          variant="secondary"
          size="icon"
          onClick={copy}
          aria-label={label}
          className={className}
        >
          {glyph}
        </Button>
      </Tooltip>
    );
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "text-muted-foreground hover:text-lamp-soft inline-flex items-center gap-2 text-[0.9375rem] transition-colors [&_svg]:size-4",
        className
      )}
    >
      {glyph}
      {copied ? "Copied" : label}
    </button>
  );
}
