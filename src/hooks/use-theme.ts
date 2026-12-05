"use client";

import { useSyncExternalStore } from "react";
import { THEME_COLORS, THEME_STORAGE_KEY, type Theme } from "@/config/theme";

const isTheme = (value: unknown): value is Theme =>
  value === "light" || value === "dark";

const read = (): Theme =>
  document.documentElement.dataset["theme"] === "light" ? "light" : "dark";

/** Sets the theme on the page, the browser chrome's colour, and remembers it. */
export function applyTheme(theme: Theme, remember = true) {
  const root = document.documentElement;
  root.dataset["theme"] = theme;
  root.style.colorScheme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLORS[theme]);
  if (!remember) return;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private windows can refuse storage; the theme still applies.
  }
}

// The page's <html data-theme> is the store: watch it, and follow other tabs.
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY && isTheme(event.newValue)) {
      applyTheme(event.newValue, false);
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    observer.disconnect();
    window.removeEventListener("storage", onStorage);
  };
};

/** The current theme; "dark" while the server renders and hydrates. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => "dark");
}

type TransitionDocument = Document & {
  startViewTransition?: (update: () => Promise<void>) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

/**
 * Switches the theme. Where the browser can, the new theme opens as a circle
 * from `origin` (the switch that was pressed); with reduced motion, or
 * without view transitions, it simply changes.
 */
export function switchTheme(next: Theme, origin?: { x: number; y: number }) {
  const doc = document as TransitionDocument;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!doc.startViewTransition || reduce) {
    applyTheme(next);
    return;
  }
  const root = document.documentElement;
  // No colour transitions while the snapshot is taken.
  root.classList.add("theme-switching");
  const transition = doc.startViewTransition(async () => {
    applyTheme(next);
    // Let observers (the scene's canvas, React) catch up before the
    // new state is captured.
    await new Promise((resolve) => window.setTimeout(resolve, 0));
  });
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );
  transition.ready
    .then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 650,
          easing: "cubic-bezier(0.2, 0.7, 0.2, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {});
  transition.finished
    .catch(() => {})
    .finally(() => root.classList.remove("theme-switching"));
}
