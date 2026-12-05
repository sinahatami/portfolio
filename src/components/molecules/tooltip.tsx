"use client";

import { Slot } from "@radix-ui/react-slot";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

type Side = "top" | "bottom" | "left" | "right";

interface TooltipProps {
  /** The tip: a few words on what the control does. */
  content: ReactNode;
  /** Where to show it; it flips to the other side if there's no room. */
  side?: Side;
  /**
   * Also describe the control with the tip (aria-describedby). Leave off when
   * the tip repeats the control's own name, so it isn't read twice.
   */
  describe?: boolean;
  /** One focusable element, such as a button; it gets the tip's handlers. */
  children: ReactElement;
}

const OPEN_DELAY = 400;
const CLOSE_DELAY = 120;
const GAP = 8;
const EDGE = 8;

/** Keyboard focus, not a click; browsers without the selector say yes. */
const focusVisible = (element: Element) => {
  try {
    return element.matches(":focus-visible");
  } catch {
    return true;
  }
};

const opposite: Record<Side, Side> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

/**
 * A short label beside a control, for a mouse hover or keyboard focus (not
 * touch). It waits a moment before showing on hover, appears at once on
 * keyboard focus, stays while the pointer is over it, and Escape, a press,
 * or leaving closes it. It follows the theme through the tokens.
 */
export function Tooltip({
  content,
  side = "top",
  describe = false,
  children,
}: TooltipProps) {
  const id = useId();
  const trigger = useRef<HTMLElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const [open, setOpen] = useState(false);

  const later = (value: boolean, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(value), delay);
  };
  const close = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Place the tip beside the control, inside the window.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const anchor = trigger.current?.getBoundingClientRect();
      const element = tip.current;
      if (!anchor || !element) return;
      const { offsetWidth: w, offsetHeight: h } = element;
      const room: Record<Side, boolean> = {
        top: anchor.top - h - GAP >= EDGE,
        bottom: anchor.bottom + h + GAP <= window.innerHeight - EDGE,
        left: anchor.left - w - GAP >= EDGE,
        right: anchor.right + w + GAP <= window.innerWidth - EDGE,
      };
      const at = room[side] || !room[opposite[side]] ? side : opposite[side];
      let x =
        at === "left"
          ? anchor.left - w - GAP
          : at === "right"
            ? anchor.right + GAP
            : anchor.left + anchor.width / 2 - w / 2;
      let y =
        at === "top"
          ? anchor.top - h - GAP
          : at === "bottom"
            ? anchor.bottom + GAP
            : anchor.top + anchor.height / 2 - h / 2;
      x = Math.min(Math.max(x, EDGE), window.innerWidth - w - EDGE);
      y = Math.min(Math.max(y, EDGE), window.innerHeight - h - EDGE);
      element.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      element.dataset["side"] = at;
    };
    place();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("scroll", place, { capture: true, passive: true });
    window.addEventListener("resize", place);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, side]);

  return (
    <>
      <Slot
        ref={trigger}
        {...(describe && open ? { "aria-describedby": id } : {})}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") later(true, OPEN_DELAY);
        }}
        onPointerLeave={() => later(false, CLOSE_DELAY)}
        onPointerDown={close}
        onFocus={(event) => {
          if (focusVisible(event.currentTarget)) later(true, 0);
        }}
        onBlur={close}
      >
        {children}
      </Slot>
      {open
        ? createPortal(
            <div
              ref={tip}
              id={id}
              role="tooltip"
              className="tooltip"
              onPointerEnter={() => window.clearTimeout(timer.current)}
              onPointerLeave={() => later(false, CLOSE_DELAY)}
            >
              {content}
            </div>,
            document.body
          )
        : null}
    </>
  );
}
