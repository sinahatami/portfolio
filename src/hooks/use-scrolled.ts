"use client";

import { useEffect, useState } from "react";

/**
 * True once the page has scrolled past `threshold`: pixels by default, or
 * viewport heights with `unit` "screens". Checked at most once a frame.
 */
export function useScrolled(
  threshold = 8,
  unit: "px" | "screens" = "px"
): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const limit =
        unit === "screens" ? threshold * window.innerHeight : threshold;
      setScrolled(window.scrollY > limit);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [threshold, unit]);

  return scrolled;
}
