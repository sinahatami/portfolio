"use client";

import type { MouseEvent } from "react";
import { Icon } from "@/components/atoms";
import { Tooltip } from "@/components/molecules";
import { useCommandCenter } from "@/components/providers/command-center-provider";
import { useScrolled } from "@/hooks/use-scrolled";
import { cn } from "@/lib/utils";

/**
 * A small round button, ringed with lamp light on hover, that appears once
 * the first screen has scrolled away and takes the page back to the top.
 * It steps aside while voice control shows its status at the bottom.
 */
export function BackToTop() {
  const { voice } = useCommandCenter();
  const past = useScrolled(0.9, "screens");
  const visible = past && !voice.listening;

  const goUp = (event: MouseEvent<HTMLButtonElement>) => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
    // From the keyboard (a click with no pointer count), focus goes to the
    // top too: the skip link, the first stop on a fresh page.
    if (event.detail === 0) {
      document.getElementById("skip-link")?.focus({ preventScroll: true });
    } else {
      event.currentTarget.blur();
    }
  };

  return (
    <Tooltip content="Back to top" side="left">
      <button
        type="button"
        onClick={goUp}
        aria-label="Back to top"
        data-print="hide"
        data-visible={visible}
        className={cn(
          "fixed right-4 bottom-4 z-30 grid size-12 place-items-center rounded-full sm:right-6 sm:bottom-6",
          "bg-night-0/80 text-lamp-soft border-hairline-strong border shadow-[0_12px_32px_-12px_var(--color-shadow)] backdrop-blur-md",
          "transition-[opacity,translate,visibility,border-color,box-shadow,color] duration-300",
          "hover:border-lamp/70 hover:text-glint hover:shadow-[0_0_26px_2px_rgb(255_181_71/0.35)]",
          visible
            ? "visible translate-y-0 opacity-100"
            : "invisible translate-y-3 opacity-0"
        )}
      >
        <Icon name="arrow-up" className="size-5" />
      </button>
    </Tooltip>
  );
}
