"use client";

import { useEffect } from "react";
import { Button, Icon } from "@/components/atoms";
import { THEME_COLORS } from "@/config/theme";
import { switchTheme, useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
import { Tooltip } from "./tooltip";

/**
 * Night or day: the switch shows where it would take you (the sun by night,
 * the moon by day), and the new theme opens as a circle from it.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme();
  const day = theme === "light";
  const label = day ? "Switch to night" : "Switch to day";

  // The browser chrome follows a remembered theme from the first visit on.
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", THEME_COLORS[theme]);
  }, [theme]);

  return (
    <Tooltip content={label} side="bottom">
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          switchTheme(day ? "dark" : "light", {
            x: box.left + box.width / 2,
            y: box.top + box.height / 2,
          });
        }}
        className={cn("text-muted-foreground hover:text-lamp-soft", className)}
      >
        <Icon name={day ? "moon" : "sun"} className="size-[1.125rem]" />
      </Button>
    </Tooltip>
  );
}
