"use client";

import { useMemo, useSyncExternalStore } from "react";

interface LocalTimeProps {
  /** IANA time zone, such as "Europe/Rome". */
  timeZone: string;
  /** The place, for the sentence: "It's 21:40 in Genoa." */
  place: string;
  className?: string;
}

const subscribe = (onTick: () => void) => {
  const timer = window.setInterval(onTick, 15_000);
  return () => window.clearInterval(timer);
};

/**
 * The time where I am, as one sentence, kept current. The server can't know
 * the reader's moment, so it sends a blank of the same width and the
 * browser fills in the time.
 */
export function LocalTime({ timeZone, place, className }: LocalTimeProps) {
  const format = useMemo(
    () =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }),
    [timeZone]
  );
  const time = useSyncExternalStore(
    subscribe,
    () => format.format(Date.now()),
    () => null
  );

  return (
    <p className={className}>
      It&apos;s{" "}
      {time ? (
        <time dateTime={time} className="tabular text-foreground">
          {time}
        </time>
      ) : (
        <span aria-hidden className="tabular invisible">
          00:00
        </span>
      )}{" "}
      in {place}.
    </p>
  );
}
