"use client";

import { useState } from "react";
import { TextLink } from "@/components/atoms";
import { PeriodLabel } from "@/components/molecules";
import type { YearMonth } from "@/domain/portfolio";
import {
  careerAxis,
  periodBar,
  type CareerLane,
  type RouteStop,
} from "@/lib/career";
import { cn } from "@/lib/utils";

interface CareerTableProps {
  stops: RouteStop[];
  now: YearMonth;
}

const LANES: { id: CareerLane; label: string }[] = [
  { id: "industry", label: "Industry" },
  { id: "research", label: "Research" },
  { id: "study", label: "Study" },
];

/**
 * Roles and degrees as rows, newest first, under a strip that puts every
 * period on one time line, a lane each for industry, research and study.
 * Pointing at a row lights its bar on the strip, so overlaps and gaps read
 * at a glance.
 */
export function CareerTable({ stops, now }: CareerTableProps) {
  const [focused, setFocused] = useState<string | null>(null);
  const axis = careerAxis(
    stops.map((stop) => stop.period),
    now
  );
  const years: number[] = [];
  for (let year = axis.firstYear + 1; year < axis.end / 12; year++) {
    years.push(year);
  }
  const yearAt = (year: number) =>
    ((year * 12 - axis.start) / (axis.end - axis.start)) * 100;
  const lanes = LANES.filter((lane) =>
    stops.some((stop) => stop.lane === lane.id)
  );

  return (
    <div>
      <div aria-hidden className="mb-10 hidden md:block">
        {lanes.map((lane) => (
          <div
            key={lane.id}
            className="grid h-[1.875rem] grid-cols-[7rem_minmax(0,1fr)] items-center"
          >
            <span className="text-dim text-[0.8125rem]">{lane.label}</span>
            <div className="relative h-full border-b border-dashed border-[rgb(163_174_203/0.12)]">
              {stops
                .filter((stop) => stop.lane === lane.id)
                .map((stop) => {
                  const bar = periodBar(stop.period, axis, now);
                  const lit = focused === stop.id;
                  return (
                    <span
                      key={stop.id}
                      className={cn(
                        "absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full transition-[opacity,box-shadow,background] duration-300",
                        lit
                          ? "bg-[linear-gradient(90deg,var(--color-lamp),#fff1d2)] shadow-[0_0_22px_4px_rgb(255_181_71/0.6)]"
                          : "bg-[linear-gradient(90deg,rgb(255_181_71/0.35),rgb(255_220_160/0.7))] shadow-[0_0_10px_rgb(255_181_71/0.25)]",
                        focused && !lit && "opacity-30"
                      )}
                      style={{
                        left: `${bar.offset}%`,
                        width: `max(${bar.span}%, 6px)`,
                      }}
                    />
                  );
                })}
            </div>
          </div>
        ))}
        <div className="grid grid-cols-[7rem_minmax(0,1fr)] pt-1.5">
          <span />
          <div className="relative h-5">
            {years.map((year) => (
              <span
                key={year}
                className="text-dim tabular absolute -translate-x-1/2 text-xs"
                style={{ left: `${yearAt(year)}%` }}
              >
                {year}
              </span>
            ))}
          </div>
        </div>
      </div>

      <ol className="border-border border-t">
        {stops.map((stop) => (
          <li
            key={stop.anchor}
            id={stop.anchor}
            data-lit={focused === stop.id}
            onMouseEnter={() => setFocused(stop.id)}
            onMouseLeave={() => setFocused(null)}
            onFocus={() => setFocused(stop.id)}
            onBlur={() => setFocused(null)}
            className="sweep group target:animate-mark border-border -mx-3 grid gap-x-10 gap-y-3 border-b px-3 py-7 md:grid-cols-[11rem_minmax(0,1fr)_minmax(0,1.3fr)] md:py-8"
          >
            <div className="text-muted-foreground group-hover:text-lamp-soft text-[0.9375rem] transition-colors md:pt-2">
              <PeriodLabel period={stop.period} now={now} showDuration />
            </div>

            <div>
              <h3 className="type-title text-[clamp(1.75rem,2.4vw,2.125rem)] leading-[1.1]">
                {stop.url ? (
                  <TextLink
                    href={stop.url}
                    tone="quiet"
                    showExternalIcon={false}
                  >
                    {stop.organization}
                  </TextLink>
                ) : (
                  stop.organization
                )}
              </h3>
              <p className="text-foreground mt-1.5 font-medium">{stop.title}</p>
            </div>

            <div className="max-w-[62ch]">
              <p className="text-muted-foreground">{stop.description}</p>
              {stop.note ? (
                <p className="text-muted-foreground mt-1.5">{stop.note}</p>
              ) : null}
              <p className="text-dim mt-3 text-sm">
                <span className="sr-only">{stop.tagsLabel}: </span>
                {stop.tags.join(", ")}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
