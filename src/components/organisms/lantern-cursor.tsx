"use client";

import { useEffect, useRef } from "react";

/** Things you can act on: the ring opens around them and brightens. */
const ACTIONABLE =
  'a[href], button:not(:disabled), [role="button"], [role="option"], summary, label[for], select';

/** Places you type into: the ring steps aside for the text cursor. */
const TYPING =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"]';

/** A mouse or trackpad, and a reader who is fine with motion. */
const WANTED =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

interface Point {
  x: number;
  y: number;
}

/**
 * A lantern carried with the mouse: a soft pool of lamp light drifts after
 * the pointer behind the page, and a thin ring follows it closely, opening
 * and brightening over anything you can act on. The system pointer stays as
 * it is; touch screens and reduced motion get neither.
 */
export function LanternCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    const glow = glowRef.current;
    if (!ring || !glow) return;

    const query = window.matchMedia(WANTED);
    const pointer: Point = { x: 0, y: 0 };
    const ringAt: Point = { x: 0, y: 0 };
    const glowAt: Point = { x: 0, y: 0 };
    let frame = 0;
    let shown = false;
    let listening = false;

    const place = (element: HTMLElement, at: Point) => {
      element.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
    };

    // Ease both toward the pointer; the light lags further than the ring.
    // The loop stops once the light has caught up, so a still mouse costs
    // nothing.
    const step = () => {
      frame = 0;
      ringAt.x += (pointer.x - ringAt.x) * 0.35;
      ringAt.y += (pointer.y - ringAt.y) * 0.35;
      glowAt.x += (pointer.x - glowAt.x) * 0.12;
      glowAt.y += (pointer.y - glowAt.y) * 0.12;
      place(ring, ringAt);
      place(glow, glowAt);
      const behind =
        Math.abs(pointer.x - glowAt.x) + Math.abs(pointer.y - glowAt.y);
      if (behind > 0.5) frame = window.requestAnimationFrame(step);
    };

    const show = (value: boolean) => {
      if (shown === value) return;
      shown = value;
      ring.dataset["shown"] = String(value);
      glow.dataset["shown"] = String(value);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (!shown) {
        // Arrive where the pointer is rather than gliding in from a corner.
        Object.assign(ringAt, pointer);
        Object.assign(glowAt, pointer);
        place(ring, ringAt);
        place(glow, glowAt);
        show(true);
      }
      if (!frame) frame = window.requestAnimationFrame(step);
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      ring.dataset["over"] = target?.closest(TYPING)
        ? "text"
        : target?.closest(ACTIONABLE)
          ? "action"
          : "none";
      // The page can also change under a resting pointer: light up there.
      onMove(event);
    };

    const onDown = () => {
      ring.dataset["pressed"] = "true";
    };
    const onUp = () => {
      ring.dataset["pressed"] = "false";
    };
    const onLeave = () => show(false);

    const root = document.documentElement;
    const start = () => {
      if (listening) return;
      listening = true;
      ring.dataset["active"] = "true";
      glow.dataset["active"] = "true";
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerover", onOver, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      root.addEventListener("mouseleave", onLeave);
      window.addEventListener("blur", onLeave);
    };
    const stop = () => {
      if (!listening) return;
      listening = false;
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      root.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      window.cancelAnimationFrame(frame);
      frame = 0;
      show(false);
      delete ring.dataset["active"];
      delete glow.dataset["active"];
    };

    const sync = () => (query.matches ? start() : stop());
    sync();
    query.addEventListener("change", sync);
    return () => {
      query.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return (
    <>
      <div
        ref={glowRef}
        aria-hidden
        data-print="hide"
        className="lantern-glow"
      />
      <div ref={ringRef} aria-hidden data-print="hide" className="lantern-ring">
        <span />
      </div>
    </>
  );
}
